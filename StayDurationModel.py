import torch
import torch.nn as nn
import torch.nn.functional as F
from dynamic_embeddings import DynamicEmbedding

class StayDurationModel(nn.Module):

    items2idx = {}
    y_mean = 0.0
    y_std = 1.0

    def __init__(self, embed_dim=16):
        super().__init__()

        # Embeddings
        self.customer_embed = DynamicEmbedding(embed_dim, initial_ids=list(range(1000))) 
        self.branch_embed = DynamicEmbedding(embed_dim, initial_ids=list(range(100)))
        self.weekday_embed = nn.Embedding(7, embed_dim)
        self.month_embed = nn.Embedding(31, embed_dim)
        self.time_embed = nn.Embedding(24, embed_dim)

        self.item_embed = DynamicEmbedding(embed_dim, initial_ids=list(range(300)))

        input_dim = embed_dim * 6 + 1

        self.fc1 = nn.Linear(input_dim, 64)
        self.fc2 = nn.Linear(64, 64 // 2)
        self.fc3 = nn.Linear(64 // 2, 1)

    def forward(self, x):

        customer_idx = x[:,0].long().tolist()
        branch_idx = x[:,1].long().tolist()
        day_idx = x[:,2].long()
        month_idx = x[:,3].long()
        time_idx = x[:,4].long()

        wait_time = x[:,5].unsqueeze(1)

        item_qyts = x[:,6:].float()

        cust_emb = self.customer_embed(customer_idx)
        branch_emb = self.branch_embed(branch_idx)
        weekday_emb = self.weekday_embed(day_idx)
        month_emb = self.month_embed(month_idx)
        time_emb = self.time_embed(time_idx)

        weighted_item_emb = torch.matmul(item_qyts, self.item_embed.embedding.weight)

        branch_item_emb = torch.cat([branch_emb, weighted_item_emb], dim=1)

        combined = torch.cat([
            cust_emb, 
            weekday_emb, 
            month_emb, 
            time_emb, 
            wait_time, 
            branch_item_emb
        ], dim=1)

        x = F.relu(self.fc1(combined))
        x = F.relu(self.fc2(x))
        out = self.fc3(x)

        return out.squeeze(1)
    
    def get_state(self):
        return {
            "model_state": self.state_dict(),
            "customer_embed": self.customer_embed.get_state(),
            "branch_embed": self.branch_embed.get_state(),
            "item_embed": self.item_embed.get_state(),
            "item2idx": self.items2idx,
            "y_mean": self.y_mean,
            "y_std": self.y_std
        }
    
    def load_state(self, state):

        customer_embed_dim = state["customer_embed"]["embed_dim"]
        branch_embed_dim = state["branch_embed"]["embed_dim"]
        item_embed_dim = state["item_embed"]["embed_dim"]
        
        self.customer_embed = DynamicEmbedding(customer_embed_dim, initial_ids=state["customer_embed"]["idx2id"])
        self.branch_embed = DynamicEmbedding(branch_embed_dim, initial_ids=state["branch_embed"]["idx2id"])
        self.item_embed = DynamicEmbedding(item_embed_dim, initial_ids=state["item_embed"]["idx2id"])

        self.load_state_dict(state["model_state"])
        self.customer_embed.load_state(state["customer_embed"])
        self.branch_embed.load_state(state["branch_embed"])
        self.item_embed.load_state(state["item_embed"])
        self.items2idx = state["item2idx"]
        self.y_mean = state["y_mean"]
        self.y_std = state["y_std"]
