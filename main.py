import pandas as pd
import numpy as np
import sqlite3
import matplotlib.pyplot as plt
import seaborn as sns
import os

# --- Configuration ---
CSV_FILE = "sales.csv"
DB_FILE = "sales_analysis.db"

def setup_database(df, db_name):
    """Creates a SQLite database and inserts data from a DataFrame."""
    print(f"--- Setting up database: {db_name} ---")
    conn = sqlite3.connect(db_name)
    
    # In SQLite, we can use to_sql to create the table and insert data
    df.to_sql("Sales_Data", conn, if_exists="replace", index=False)
    
    print("Table 'Sales_Data' created and data inserted successfully.")
    return conn

def perform_sql_analysis(conn):
    """Executes SQL queries to get insights."""
    print("\n--- SQL Analysis: Sales by Category ---")
    query = """
    SELECT category, SUM(total_amount) as total_sales
    FROM Sales_Data
    GROUP BY category
    ORDER BY total_sales DESC;
    """
    category_sales = pd.read_sql_query(query, conn)
    print(category_sales)
    return category_sales

def perform_numpy_analysis(df):
    """Uses NumPy for statistical analysis."""
    print("\n--- NumPy Statistical Analysis ---")
    sales_array = df['total_amount'].to_numpy()
    
    mean_val = np.mean(sales_array)
    median_val = np.median(sales_array)
    std_dev = np.std(sales_array)
    max_val = np.max(sales_array)
    
    print(f"Mean Sales: {mean_val:.2f}")
    print(f"Median Sales: {median_val:.2f}")
    print(f"Standard Deviation: {std_dev:.2f}")
    print(f"Max Single Sale: {max_val:.2f}")

def generate_visualizations(category_sales):
    """Creates charts using Matplotlib and Seaborn."""
    print("\n--- Generating Visualizations ---")
    plt.figure(figsize=(10, 6))
    sns.barplot(x='category', y='total_sales', data=category_sales, palette='viridis')
    plt.title("Total Sales by Category", fontsize=16)
    plt.xlabel("Category", fontsize=12)
    plt.ylabel("Total Sales ($)", fontsize=12)
    
    # Save the plot
    plt.tight_layout()
    plt.savefig("sales_by_category.png")
    print("Chart saved as 'sales_by_category.png'.")
    plt.show()

def main():
    # 1. Load Data
    if not os.path.exists(CSV_FILE):
        print(f"Error: {CSV_FILE} not found.")
        return

    df = pd.read_csv(CSV_FILE)
    print("--- Original Data ---")
    print(df.head())

    # 2. Data Cleaning (Pandas)
    print("\n--- Data Cleaning (Pandas) ---")
    df.drop_duplicates(inplace=True)
    df.fillna(0, inplace=True)
    # Ensure total_amount is calculated correctly if not provided or to verify
    df['total_amount'] = df['quantity'] * df['price']
    print("Cleaning complete.")

    # 3. Database Setup (SQL)
    conn = setup_database(df, DB_FILE)

    # 4. SQL Analysis
    category_sales = perform_sql_analysis(conn)

    # 5. NumPy Analysis
    perform_numpy_analysis(df)

    # 6. Visualization
    generate_visualizations(category_sales)

    # Close connection
    conn.close()
    print("\nSystem execution completed successfully.")

if __name__ == "__main__":
    main()
