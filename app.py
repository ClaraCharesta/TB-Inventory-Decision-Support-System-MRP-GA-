import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import pygad

# =========================
# PAGE CONFIG + THEME
# =========================
st.set_page_config(page_title="MRP DSS GA System", layout="wide")

st.markdown("""
<style>
.stApp {
    background: linear-gradient(to right, #fff0f5, #ffe4ec);
}
h1, h2, h3 {
    color: #d63384;
}
</style>
""", unsafe_allow_html=True)

# =========================
# HEADER + SYSTEM EXPLANATION
# =========================
st.title("📦 Inventory Decision Support System (MRP + GA)")

st.markdown("""
### 💡 Tentang Sistem Ini
Sistem ini adalah **Decision Support System (DSS)** untuk optimasi persediaan barang menggunakan:

- 📊 **MRP Logic (Material Requirement Planning)**
- 🧠 **Inventory Analytics (Demand, Stock, Risk)**
- 🧬 **Genetic Algorithm (GA) Optimization**

👉 Tujuan utama:
- Mengurangi stockout (kehabisan barang)
- Menghindari overstock (kelebihan barang)
- Mengoptimalkan alokasi stok per region

---

### 📌 Fungsi Genetic Algorithm (GA)
GA di sini digunakan untuk:
- Mencari **alokasi stok optimal**
- Meniru proses evolusi (selection, mutation, crossover)
- Menghasilkan solusi terbaik berdasarkan fitness:
  - ✔ Fill rate tinggi
  - ✔ Stockout rendah
  - ✔ Overstock minimal
""")

# =========================
# FILE UPLOAD + REQUIREMENT
# =========================
st.subheader("📂 Upload Dataset")

st.info("""
### 📌 Format CSV WAJIB:
Dataset harus memiliki kolom berikut:

- Order Region
- Order Item Quantity
- Days for shipping (real)
- Sales

⚠ Jika kolom tidak sesuai, sistem tidak bisa dijalankan
""")

file = st.file_uploader("Upload CSV File", type=["csv"])

if file:

    df_raw = pd.read_csv(file, encoding="latin1")

    # =========================
    # BEFORE PREPROCESS (RAW DATA)
    # =========================
    st.subheader("📄 Raw Data (Before Preprocessing)")
    st.dataframe(df_raw.head(10), use_container_width=True)

    # =========================
    # CLEANING
    # =========================
    df = df_raw[
        [
            "Order Region",
            "Order Item Quantity",
            "Days for shipping (real)",
            "Sales"
        ]
    ].dropna()

    # =========================
    # AFTER PREPROCESS
    # =========================
    st.subheader("🧼 Clean Data (After Preprocessing)")
    st.dataframe(df.head(10), use_container_width=True)

    # =========================
    # AGGREGATION MODEL
    # =========================
    inv = df.groupby("Order Region").agg({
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

    # =========================
    # KPI DASHBOARD (EXPANDED)
    # =========================
    st.subheader("📊 KPI Dashboard")

    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Total Demand", f"{int(inv['Demand'].sum()):,}")
    c2.metric("Avg Health Score", f"{inv['Health_Score'].mean():.1f}")
    c3.metric("High Risk Region", int((inv['Risk_Level'] == '🔴 High Risk').sum()))
    c4.metric("Total Revenue", f"{inv['Revenue'].sum():,.0f}")

    c5, c6, c7, c8 = st.columns(4)
    c5.metric("Avg Lead Time", f"{inv['Lead_Time'].mean():.2f}")
    c6.metric("Total Safety Stock", int(inv['Safety_Stock'].sum()))
    c7.metric("Total Current Stock", int(inv['Current_Stock'].sum()))
    c8.metric("Stock Coverage (%)", f"{(inv['Current_Stock'].sum()/inv['Demand'].sum()*100):.2f}")

    st.markdown("---")

    # =========================
    # VISUALIZATION
    # =========================
    col1, col2 = st.columns(2)

    with col1:
        fig = px.bar(inv, x="Region", y="Health_Score", color="Risk_Level")
        st.plotly_chart(fig, use_container_width=True)

    with col2:
        st.bar_chart(inv.set_index("Region")[["Current_Stock", "Demand"]])

    # =========================
    # GA SECTION
    # =========================
    st.subheader("🧬 Genetic Algorithm Optimization Engine")

    demand = inv["Demand"].values

    gen = st.slider("Generations", 50, 300, 120)
    pop = st.slider("Population", 20, 150, 60)
    mut = st.slider("Mutation %", 1, 30, 10)

    if st.button("🚀 RUN OPTIMIZATION"):

        # =========================
        # FITNESS FUNCTION FIXED
        # =========================
        def fitness_func(ga_instance, solution, solution_idx):

            solution = np.array(solution)

            fill = np.sum(np.minimum(solution, demand)) / np.sum(demand)
            stockout = np.sum(np.maximum(demand - solution, 0)) / np.sum(demand)
            over = np.sum(np.maximum(solution - demand, 0)) / np.sum(demand)

            return 0.6 * fill - 0.3 * stockout - 0.1 * over

        ga = pygad.GA(
            num_generations=gen,
            sol_per_pop=pop,
            num_genes=len(demand),
            num_parents_mating=10,
            fitness_func=fitness_func,
            mutation_percent_genes=mut,
            gene_space={"low": 0, "high": int(demand.max() * 1.3)}
        )

        ga.run()

        solution, fitness, _ = ga.best_solution()
        solution = np.array(solution)

        # =========================
        # GA KPI
        # =========================
        fill = np.sum(np.minimum(solution, demand)) / np.sum(demand)
        stockout = np.sum(np.maximum(demand - solution, 0)) / np.sum(demand)

        st.subheader("📌 GA Optimization Results")

        c1, c2, c3 = st.columns(3)
        c1.metric("Fitness Score", f"{fitness:.4f}")
        c2.metric("Fill Rate", f"{fill*100:.2f}%")
        c3.metric("Stockout Risk", f"{stockout*100:.2f}%")

        # =========================
        # RESULT TABLE
        # =========================
        inv["Optimal Allocation"] = solution.astype(int)
        inv["Gap"] = inv["Optimal Allocation"] - inv["Current_Stock"]

        def action(x):
            if x > 0:
                return "🔴 NEED ADD STOCK"
            elif x < 0:
                return "🟡 REDUCE STOCK"
            return "🟢 STABLE"

        inv["Action"] = inv["Gap"].apply(action)

        st.subheader("🎯 Recommendation Engine Output")
        st.dataframe(inv, use_container_width=True)

        # =========================
        # COMPARISON CHART
        # =========================
        fig2 = px.bar(
            inv,
            x="Region",
            y=["Current_Stock", "Optimal Allocation"],
            barmode="group"
        )

        st.plotly_chart(fig2, use_container_width=True)

else:
    st.warning("Silakan upload file CSV terlebih dahulu untuk menjalankan sistem")