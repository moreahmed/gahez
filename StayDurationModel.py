import torch
import torch.nn as nn
import torch.nn.functional as F


class StayDurationModel(nn.Module):

    items2idx = {}
    customer2idx = {}
    branch2idx = {}
    y_mean = 0
    y_std = 1

    def __init__(self, n_customers, n_branches, n_items, embed_dim=16):
        super().__init__()

        # Embeddings
        self.customer_embed = nn.Embedding(n_customers, embed_dim)
        self.branch_embed = nn.Embedding(n_branches, embed_dim)
        self.weekday_embed = nn.Embedding(7, embed_dim)
        self.month_embed = nn.Embedding(31, embed_dim)
        self.time_embed = nn.Embedding(24, embed_dim)

        self.item_embed = nn.Embedding(n_items, embed_dim)

        input_dim = embed_dim * 6 + 1

        self.fc1 = nn.Linear(input_dim, 64)
        self.fc2 = nn.Linear(64, 64 // 2)
        self.fc3 = nn.Linear(64 // 2, 1)

    def forward(self, x):

        customer_idx = x[:,0].long()
        branch_idx = x[:,1].long()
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

        weighted_item_emb = torch.matmul(item_qyts, self.item_embed.weight)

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
            "item2idx": self.items2idx,
            "customer2idx": self.customer2idx,
            "branch2idx": self.branch2idx,
            "y_mean": self.y_mean,
            "y_std": self.y_std,
            "metadata": {
                "n_customers": self.customer_embed.num_embeddings,
                "n_branches": self.branch_embed.num_embeddings,
                "n_items": self.item_embed.num_embeddings
            }
        }
    
    def load_state(self, state):
        self.load_state_dict(state["model_state"])
        self.items2idx = state["item2idx"]
        self.y_mean = state["y_mean"]
        self.y_std = state["y_std"]
        self.customer2idx = state["customer2idx"]
        self.branch2idx = state["branch2idx"]
