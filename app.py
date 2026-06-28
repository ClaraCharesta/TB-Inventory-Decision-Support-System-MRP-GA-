import os
import io
import json
import threading
import socket
import pandas as pd
import numpy as np
import pygad
import streamlit as st
import uvicorn
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

# ==========================================
# FASTAPI APP INITIALIZATION
# ==========================================
app = FastAPI(title="MRP GA-DSS Optimizer Backend")

# Enable CORS for development cross-port communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global in-memory cache for uploaded dataset
global_store = {
    "df_raw": None,
    "df_clean": None,
    "inv": None
}

# ==========================================
# REST API ENDPOINTS
# ==========================================

@app.post("/api/upload")
async def upload_dataset(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df_raw = pd.read_csv(io.BytesIO(contents), encoding="latin1")
        
        required_cols = [
            "Order Region",
            "Order Item Quantity",
            "Days for shipping (real)",
            "Sales"
        ]
        for col in required_cols:
            if col not in df_raw.columns:
                return {
                    "status": "error",
                    "message": f"Missing required column: '{col}'"
                }

        raw_head = df_raw[required_cols].head(10).to_dict(orient="records")
        df_clean = df_raw[required_cols].dropna()

        inv = df_clean.groupby("Order Region").agg({
            "Order Item Quantity": "sum",
            "Days for shipping (real)": "mean",
            "Sales": "sum"
        }).reset_index()

        inv.columns = ["Region", "Demand", "Lead_Time", "Revenue"]

        inv["Safety_Stock"] = (inv["Demand"] * 0.2).astype(int)
        inv["Current_Stock"] = (inv["Demand"] * 0.75).astype(int)
        inv["ROP"] = (
            inv["Lead_Time"] * (inv["Demand"] / 30)
            + inv["Safety_Stock"]
        ).astype(int)
        inv["Health_Score"] = (inv["Current_Stock"] / inv["Demand"] * 100).clip(0, 100)
        inv["Risk_Level"] = np.where(
            inv["Current_Stock"] < inv["ROP"],
            "🔴 High Risk",
            "🟢 Safe"
        )

        global_store["df_raw"] = df_raw
        global_store["df_clean"] = df_clean
        global_store["inv"] = inv

        data_list = inv.to_dict(orient="records")
        return {
            "status": "success",
            "message": "Dataset uploaded and processed successfully",
            "data": data_list,
            "raw_head": raw_head
        }

    except Exception as e:
        return {
            "status": "error",
            "message": f"Processing failed: {str(e)}"
        }


class OptimizeRequest(BaseModel):
    generations: int
    population: int
    mutationPercent: int
    weight_fill: float
    weight_stockout: float
    weight_overstock: float


@app.post("/api/optimize")
async def run_optimization(req: OptimizeRequest):
    inv = global_store["inv"]
    if inv is None:
        raise HTTPException(
            status_code=400,
            detail="No dataset uploaded yet. Upload a CSV file before running GA optimization."
        )

    try:
        demand = inv["Demand"].values

        def fitness_func(ga_instance, solution, solution_idx):
            solution = np.array(solution)
            fill = np.sum(np.minimum(solution, demand)) / np.sum(demand)
            stockout = np.sum(np.maximum(demand - solution, 0)) / np.sum(demand)
            over = np.sum(np.maximum(solution - demand, 0)) / np.sum(demand)
            return (
                req.weight_fill * fill 
                - req.weight_stockout * stockout 
                - req.weight_overstock * over
            )

        ga = pygad.GA(
            num_generations=req.generations,
            sol_per_pop=req.population,
            num_genes=len(demand),
            num_parents_mating=min(10, req.population // 2),
            fitness_func=fitness_func,
            mutation_percent_genes=req.mutationPercent,
            gene_space={"low": 0, "high": int(demand.max() * 1.3)}
        )

        ga.run()

        solution, fitness, _ = ga.best_solution()
        solution = np.array(solution)

        fill = np.sum(np.minimum(solution, demand)) / np.sum(demand)
        stockout = np.sum(np.maximum(demand - solution, 0)) / np.sum(demand)
        gap = solution.astype(int) - inv["Current_Stock"].values

        return {
            "status": "success",
            "results": {
                "fitness": float(fitness),
                "fill": float(fill),
                "stockout": float(stockout),
                "optimal_allocation": solution.astype(int).tolist(),
                "gap": gap.tolist()
            }
        }

    except Exception as e:
        return {
            "status": "error",
            "message": f"GA Execution failed: {str(e)}"
        }

# ==========================================
# SERVING STATIC FRONTEND
# ==========================================
dist_path = "frontend/dist"
if os.path.exists(dist_path):
    app.mount("/", StaticFiles(directory=dist_path, html=True), name="static")

# ==========================================
# STREAMLIT BACKGROUND PROCESS MANAGEMENT
# ==========================================

# Port check helper
def is_port_free(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('127.0.0.1', port)) != 0

# Start FastAPI server inside thread
def run_fastapi_server():
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="warning")

# Boot FastAPI server thread if not already running on port 8000
if is_port_free(8000):
    api_thread = threading.Thread(target=run_fastapi_server, daemon=True)
    api_thread.start()

# ==========================================
# STREAMLIT PAGE SETUP
# ==========================================
st.set_page_config(page_title="MRP GA-DSS Optimization System", layout="wide")

# Hide default Streamlit styles
st.markdown("""
<style>
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}
    header {visibility: hidden;}
    [data-testid="stHeader"] {display: none;}
    
    /* Remove padding/margins from all Streamlit wrapper layers */
    .stApp {
        padding: 0px !important;
        margin: 0px !important;
        height: 100vh !important;
        width: 100vw !important;
    }
    [data-testid="stAppViewBlockContainer"], [data-testid="stMainBlockContainer"], .block-container {
        padding: 0px !important;
        margin: 0px !important;
        max-width: 100% !important;
        width: 100% !important;
        height: 100% !important;
    }
    div[data-testid="stVerticalBlock"] > div {
        padding: 0px !important;
        margin: 0px !important;
    }
    
    /* Overlay iframe on top of everything at 100vw/100vh */
    iframe {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        border: none !important;
        margin: 0px !important;
        padding: 0px !important;
        z-index: 999999 !important;
    }
</style>
""", unsafe_allow_html=True)

# Embed compiled React SPA served from FastAPI port 8000
st.components.v1.iframe("http://127.0.0.1:8000", height=1000)