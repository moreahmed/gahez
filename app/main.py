from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
from StayDurationModel import StayDurationModel
import torch
import threading
import os
import numpy as np
import pandas as pd

class Item(BaseModel):
    item_name: str
    quantity: float

class DataSample(BaseModel):
    customer_id: str
    branch_id: str
    date: str  # YYYY-MM-DD
    time_hour: int  # 0-23
    wait_time: float
    items: List[Item]

class PredictRequest(BaseModel):
    samples: List[DataSample]

app = FastAPI()

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

state = torch.load("model.pth", map_location=device, weights_only=False) if os.path.exists("model.pth") else None

model = None

if state:
    n_customers = state["metadata"]["n_customers"]
    n_branches = state["metadata"]["n_branches"]
    n_items = state["metadata"]["n_items"]

    model = StayDurationModel(n_customers, n_branches, n_items).to(device)

    model.load_state(state)

    optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
    criterion = torch.nn.MSELoss()

    print("Model loaded successfully.")
else:
    print("No model state found. Please train the model first.")
    model = StayDurationModel(0, 0, 0).to(device)

train_lock = threading.Lock()

MODEL_PATH = "model.pth"


def prepare_batch(samples: List[DataSample]):
    customer_ids = []
    branch_ids = []
    weekdays = []
    months = []
    times = []
    wait_times = []
    item_vectors = []

    for sample in samples:
        customer_ids.append(model.customer2idx.get(sample.customer_id, model.customer2idx["<unk>"]))
        branch_ids.append(model.branch2idx.get(sample.branch_id, model.branch2idx["<unk>"]))
        weekdays.append(pd.to_datetime(sample.date).dayofweek)
        months.append(pd.to_datetime(sample.date).month - 1)
        times.append(sample.time_hour)
        wait_times.append(sample.wait_time)

        order = {item.item_name: item.quantity for item in sample.items}
        vec = np.zeros(len(model.items2idx), dtype=np.float32)

        for item_name, quantity in order.items():
            idx = model.items2idx.get(item_name, model.items2idx["<unk>"])
            if idx is not None:
                vec[idx] = quantity

        item_vectors.append(vec)

    customer_ids = torch.tensor(customer_ids, dtype=torch.long, device=device)
    branch_ids = torch.tensor(branch_ids, dtype=torch.long, device=device)
    weekdays = torch.tensor(weekdays, dtype=torch.long, device=device)
    months = torch.tensor(months, dtype=torch.long, device=device)
    times = torch.tensor(times, dtype=torch.long, device=device)
    wait_times = torch.tensor(wait_times, dtype=torch.float32, device=device).unsqueeze(1)
    item_vectors = torch.tensor(item_vectors, dtype=torch.float32, device=device)

    input_tensor = torch.cat([
        customer_ids.unsqueeze(1),
        branch_ids.unsqueeze(1),     
        weekdays.unsqueeze(1),
        months.unsqueeze(1),
        times.unsqueeze(1),
        wait_times,
        item_vectors
    ], dim=1)

    return input_tensor


@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.post("/predict")
def predict(req: PredictRequest):
    with torch.no_grad():
        batch = prepare_batch(req.samples)
        preds = model(batch)
        preds = preds.cpu().tolist()

        # Denormalize predictions
        preds = np.array(preds)
        preds = preds * model.y_std + model.y_mean

    return {"predictions": preds.tolist()}