import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
from sqlalchemy import text

SENSOR_COLS = ["vibration", "carbon_monoxide"]

# ── Table naming ──────────────────────────────────────────────────────────────


def make_training_table(distance):
    """Return the canonical training table name for a given distance."""
    return f"esp_data_{distance}_training"


def make_testing_table(distance, missing_pct=None, scenario=None):
    """Return the canonical testing table name for a given distance, missing %, and scenario."""
    base = f"esp_data_{distance}_testing"
    if missing_pct is not None:
        base += f"_{missing_pct}"
    if scenario is not None:
        base += f"_{scenario}"
    return base


# ── Missing-data simulation ───────────────────────────────────────────────────


def get_scenario_indices(df_index, missing_pct, scenario, random_state=42):
    """Return a subset of df_index to blank out for the given scenario."""
    n = len(df_index)
    third = n // 3

    if scenario == "start":
        section = df_index[:third]
    elif scenario == "middle":
        section = df_index[third : 2 * third]
    else:  # end
        section = df_index[2 * third :]

    n_missing = max(1, int(len(section) * missing_pct))
    rng = np.random.default_rng(random_state)
    chosen_pos = rng.choice(len(section), size=n_missing, replace=False)
    return section[chosen_pos]


# ── Plotting ──────────────────────────────────────────────────────────────────


def plot_sensor_data(df_plot, title):
    dt = (
        pd.to_datetime(df_plot["timestamp"], unit="s")
        .dt.tz_localize("UTC")
        .dt.tz_convert("Asia/Jakarta")
        .dt.tz_localize(None)
    )

    fig, ax = plt.subplots(figsize=(18, 5))
    fig.suptitle(title, fontsize=14, fontweight="bold")

    ax.plot(
        dt,
        df_plot["vibration"],
        color="#3498db",
        linewidth=0.8,
        alpha=0.85,
        label="Vibration",
    )
    ax.plot(
        dt,
        df_plot["carbon_monoxide"],
        color="#e74c3c",
        linewidth=0.8,
        alpha=0.85,
        label="Carbon Monoxide",
    )

    ax.xaxis.set_major_locator(mdates.SecondLocator(interval=30))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M:%S"))
    ax.set_xlabel("Waktu", fontsize=11, fontweight="bold")
    ax.set_ylabel("Nilai", fontsize=11, fontweight="bold")
    ax.legend(fontsize=10)
    ax.grid(True, alpha=0.3)

    fig.autofmt_xdate(rotation=30)
    plt.tight_layout()
    plt.show()

    title = (
        title.replace("start", "Awal")
        .replace("middle", "Tengah")
        .replace("end", "Akhir")
    )
    filename = (
        title.lower()
        .replace(" ", "_")
        .replace("|", "")
        .replace(":", "")
        .replace("/", "")
        + ".png"
    )
    fig.savefig(filename, dpi=300)
    print(f"Plot disimpan sebagai '{filename}'")


# ── Database helpers ──────────────────────────────────────────────────────────


def load_from_db(engine, table_name):
    """Load id, timestamp, and sensor columns from a PostgreSQL table."""
    query = text(
        f"SELECT id, timestamp, vibration, carbon_monoxide"
        f" FROM {table_name} ORDER BY timestamp"
    )
    with engine.connect() as conn:
        df = pd.read_sql(query, conn)
    n_missing = df[SENSOR_COLS].isnull().sum().to_dict()
    print(f"Loaded {len(df)} rows from '{table_name}'  |  missing: {n_missing}")
    return df


def replace_table_with_missing_data(engine, table_name, df_missing):
    """
    Replace table sensor values with the generated missing-data version and
    clear previous imputed values.

    Parameters
    ----------
    engine     : SQLAlchemy engine
    table_name : target PostgreSQL table
    df_missing : DataFrame with 'id', 'vibration', and 'carbon_monoxide'
                 containing the intentionally generated NaN pattern
    """
    rows = [
        {
            "id": i,
            "vib": None if pd.isna(v) else float(v),
            "co": None if pd.isna(c) else float(c),
        }
        for i, v, c in zip(
            df_missing["id"],
            df_missing["vibration"],
            df_missing["carbon_monoxide"],
        )
    ]
    with engine.begin() as conn:
        conn.execute(
            text(f"""
                UPDATE {table_name}
                SET vibration                = :vib,
                    carbon_monoxide         = :co,
                    imputed_vibration       = NULL,
                    imputed_carbon_monoxide = NULL
                WHERE id = :id
            """),
            rows,
        )
    print(f"  Replaced sensor values with generated missing data in '{table_name}'")


def save_imputed_to_db(engine, table_name, df_ids, df_missing, df_imputed, sensor_cols):
    """
    Write imputed sensor values back only for rows/columns that were
    intentionally set missing in the generated dataset.

    Parameters
    ----------
    engine      : SQLAlchemy engine
    table_name  : target PostgreSQL table
    df_ids      : DataFrame that contains the 'id' column (same index as df_imputed)
    df_missing  : DataFrame with generated NaN values
    df_imputed  : DataFrame with fully imputed sensor values
    sensor_cols : list of sensor column names
    """
    missing_mask = df_missing[sensor_cols].isnull()
    rows = [
        {
            "id": row_id,
            "vib": (
                float(imputed_row["vibration"]) if missing_row["vibration"] else None
            ),
            "co": (
                float(imputed_row["carbon_monoxide"])
                if missing_row["carbon_monoxide"]
                else None
            ),
        }
        for row_id, missing_row, imputed_row in zip(
            df_ids["id"],
            missing_mask.to_dict("records"),
            df_imputed.to_dict("records"),
        )
        if missing_row["vibration"] or missing_row["carbon_monoxide"]
    ]
    with engine.begin() as conn:
        conn.execute(
            text(f"""
                UPDATE {table_name}
                SET imputed_vibration       = :vib,
                    imputed_carbon_monoxide = :co
                WHERE id = :id
            """),
            rows,
        )
    print(f"  Saved imputed values for {len(rows)} missing rows → '{table_name}'")


def save_loop_results_to_db(
    engine, df_test_orig, df_missing, df_imputed, missing_pct_frac, scenario, distance
):
    """
    Write the generated missing dataset and imputed values into the
    scenario-specific DB table.

    Parameters
    ----------
    engine          : SQLAlchemy engine
    df_test_orig    : original testing DataFrame with 'id' column (no NaN)
    df_missing      : sensor-only DataFrame with NaN already applied
    df_imputed      : DataFrame with fully imputed sensor values
    missing_pct_frac: current missing fraction (e.g. 0.10)
    scenario        : current scenario label
    distance        : sensor distance in meters
    """
    missing_pct_int = int(round(missing_pct_frac * 100))
    tbl = make_testing_table(distance, missing_pct_int, scenario)

    print(f"  [DB] Writing generated missing dataset → '{tbl}'  (scenario={scenario})")

    df_missing_with_ids = df_test_orig[["id"]].join(df_missing)
    replace_table_with_missing_data(engine, tbl, df_missing_with_ids)
    save_imputed_to_db(
        engine,
        tbl,
        df_test_orig,
        df_missing,
        df_imputed,
        SENSOR_COLS,
    )
