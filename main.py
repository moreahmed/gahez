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
    customer_id: int
    branch_id: int
    date: str  # YYYY-MM-DD
    time_hour: int  # 0-23
    wait_time: float
    items: List[Item]

class TrainInpuRequest(BaseModel):
    samples: List[DataSample]
    targets: List[float]

class PredictRequest(BaseModel):
    samples: List[DataSample]




app = FastAPI()

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

model = StayDurationModel(embed_dim=16).to(device)
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
criterion = torch.nn.MSELoss()

train_lock = threading.Lock()

MODEL_PATH = "model.pth"

def load_checkpoint(model, path):
    if os.path.exists(path):
        state = torch.load(path, map_location=device, weights_only=False)
        model.load_state(state)
    else:
        print(f"Checkpoint {path} not found. Starting with a new model.")

def save_checkpoint():
    state = model.get_state()
    torch.save(state, MODEL_PATH)

load_checkpoint(model, MODEL_PATH)

def order_to_vector(order_dict, items2idx):
    vec = np.zeros(len(items2idx), dtype=np.float32)
    for item_name , quantity in order_dict.items():
        idx = model.items2idx[item_name]
        vec[idx] = quantity

    return vec

def prepare_batch(samples: List[DataSample]):
    customer_ids = []
    branch_ids = []
    weekdays = []
    months = []
    times = []
    wait_times = []
    item_vectors = []

    new_items = []

    for sample in samples:
        customer_ids.append(sample.customer_id)
        branch_ids.append(sample.branch_id)
        weekdays.append(pd.to_datetime(sample.date).dayofweek)
        months.append(pd.to_datetime(sample.date).month)
        times.append(sample.time_hour)
        wait_times.append(sample.wait_time)

        for item in sample.items:
            if item.item_name not in model.items2idx:
                new_items.append(item.item_name)

    for item in new_items:
        model.items2idx[item] = len(model.items2idx)

    model.item_embed.add_ids(new_items)

    for sample in samples:
        order = {item.item_name: item.quantity for item in sample.items}
        vec = order_to_vector(order, model.items2idx)
        item_vectors.append(vec)

    model.customer_embed.add_ids(customer_ids)
    model.branch_embed.add_ids(branch_ids)
    
    base_features = torch.tensor(
        [customer_ids, branch_ids, weekdays, months, times, wait_times],
        dtype=torch.float32
    ).T.to(device)

    items_tensor = torch.tensor(item_vectors, dtype=torch.float32).to(device)

    return torch.cat([base_features, items_tensor], dim=1)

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

@app.post("/train")
def train(req: TrainInpuRequest):
    if len(req.samples) != len(req.targets):
        raise HTTPException(status_code=400, detail="Samples and targets must have the same length")

    batch = prepare_batch(req.samples)
    # Normalize targets
    
    targets = np.array(req.targets, dtype=np.float32)
    targets = [(target - model.y_mean) / model.y_std for target in targets.tolist()]
    targets = torch.tensor(targets, dtype=torch.float32).to(device).unsqueeze(1)
    
    with train_lock:
        model.train()

        optimizer.zero_grad()
        outputs = model(batch)
        loss = criterion(outputs, targets)
        loss.backward()
        optimizer.step()

        save_checkpoint()

    return {"loss": loss.item()}