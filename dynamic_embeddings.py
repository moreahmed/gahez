import torch
import torch.nn as nn

class DynamicEmbedding(nn.Module):
    def __init__(self, embed_dim, initial_ids=None):
        super().__init__()
        self.embed_dim = embed_dim
        self.id2idx = {}
        self.idx2id = []
        self.embedding = nn.Embedding(0, embed_dim)

        if initial_ids:
            self.add_ids(initial_ids)

    @property
    def weight(self):
        return self.embedding.weight

    def forward(self, ids):
        # ids: list or tensor of IDs (int or str)
        indices = []
        new_ids = []

        for id_ in ids:
            if id_ not in self.id2idx:
                new_ids.append(id_)

        if new_ids:
            self.add_ids(new_ids)

        for id_ in ids:
            indices.append(self.id2idx[id_])

        idx_tensor = torch.tensor(indices, device=self.embedding.weight.device)
        return self.embedding(idx_tensor)

    def add_ids(self, new_ids):
        current_num = self.embedding.num_embeddings
        new_num = current_num + len(new_ids)

        new_embedding = nn.Embedding(new_num, self.embed_dim)
        if current_num > 0:
            new_embedding.weight.data[:current_num] = self.embedding.weight.data

        nn.init.normal_(new_embedding.weight.data[current_num:])

        self.embedding = new_embedding.to(self.embedding.weight.device)

        for id_ in new_ids:
            self.idx2id.append(id_)
            self.id2idx[id_] = len(self.idx2id) - 1


    def get_state(self):
        # Return dict of embeddings + mapping for saving
        return {
            'weight': self.embedding.weight.data.cpu(),
            'id2idx': self.id2idx,
            'idx2id': self.idx2id,
            'embed_dim': self.embed_dim
        }

    def load_state(self, state):
        # Load weights + mappings
        weight = state['weight']
        self.embedding = nn.Embedding(weight.size(0), weight.size(1))
        self.embedding.weight.data.copy_(weight)
        self.id2idx = state['id2idx']
        self.idx2id = state['idx2id']
        self.embed_dim = state['embed_dim']
