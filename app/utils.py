import torch
import hashlib

def stable_hash(s: str, num_buckets: int = 100000):
    return int(hashlib.md5(s.encode()).hexdigest(), 16) % num_buckets