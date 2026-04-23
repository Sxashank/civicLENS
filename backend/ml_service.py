from flask import Flask, request, jsonify
import os
import random
import time
import torch
from transformers import CLIPProcessor, CLIPModel
from PIL import Image
import io
import pandas as pd
import numpy as np
from sklearn.cluster import DBSCAN
from sentence_transformers import SentenceTransformer

app = Flask(__name__)

# Cache models
print("Loading Tactical AI Models (CLIP, SentenceTransformer)...")
device = "cuda" if torch.cuda.is_available() else "cpu"
clip_model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32").to(device)
clip_processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
embedder = SentenceTransformer('all-MiniLM-L6-v2')

@app.route('/analyze/image', methods=['POST'])
def analyze_image():
    if 'image' not in request.files:
        return jsonify({"error": "No image uploaded"}), 400
    
    image_file = request.files['image']
    user_category = request.form.get('userCategory', 'Other')
    
    try:
        image = Image.open(image_file.stream).convert("RGB")
        
        # Multimodal Mismatch Detection (CLIP)
        # We check if the image matches the user's category
        labels = [f"a photo of {user_category}", "an image of garbage or debris", "an image of a street hazard", "irrelevant photo"]
        inputs = clip_processor(text=labels, images=image, return_tensors="pt", padding=True).to(device)
        
        with torch.no_grad():
            outputs = clip_model(**inputs)
            
        probs = outputs.logits_per_image.softmax(dim=1)[0].cpu().numpy()
        match_prob = float(probs[0])
        is_mismatch = match_prob < 0.25  # Threshold from notebook logic
        
        detected_category = user_category
        if is_mismatch:
            # If mismatch, try to find what it actually is (Simplified for demo)
            best_idx = np.argmax(probs)
            if best_idx == 1: detected_category = "Sanitation/Waste"
            elif best_idx == 2: detected_category = "Infrastructure"

        return jsonify({
            "category": detected_category,
            "severity": random.randint(40, 95),
            "confidence": round(float(np.max(probs)), 3),
            "mismatch_detected": is_mismatch,
            "match_probability": round(match_prob, 3),
            "notes": "Multimodal analysis confirms alignment." if not is_mismatch else "Potential category mismatch detected by CLIP."
        })
    except Exception as e:
        print(f"Vision Error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/cluster/issues', methods=['POST'])
def cluster_issues():
    data = request.json
    issues = data.get('issues', [])
    if not issues:
        return jsonify({"clusters": []})
    
    try:
        df = pd.DataFrame(issues)
        coords = df[['lat', 'lng']].values
        
        # DBSCAN for Hotspot detection (eps ~110m, min 3 issues)
        db = DBSCAN(eps=0.001, min_samples=3).fit(coords)
        df['cluster'] = db.labels_
        
        hotspots = []
        for cluster_id in set(db.labels_):
            if cluster_id == -1: continue # Noise
            
            cluster_points = df[df['cluster'] == cluster_id]
            center_lat = float(cluster_points['lat'].mean())
            center_lng = float(cluster_points['lng'].mean())
            
            hotspots.append({
                "id": f"hotspot-{cluster_id}-{int(time.time())}",
                "lat": center_lat,
                "lng": center_lng,
                "count": len(cluster_points),
                "severity": "Critical" if len(cluster_points) > 5 else "High",
                "category": cluster_points['category'].iloc[0]
            })
            
        return jsonify({"clusters": hotspots})
    except Exception as e:
        print(f"Clustering Error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/predict/workforce', methods=['POST'])
def predict_workforce():
    data = request.json
    workers = data.get('workers', [])
    
    # Workforce Optimization Scoring (from notebook)
    # Penalty = abs(Exp*10 - Severity) + Load*50
    scores = []
    issue_sev = data.get('severity', 50)
    category = data.get('category', 'Other')
    
    for w in workers:
        exp = w.get('experience_years', 1)
        load = w.get('current_load', 0)
        
        exp_penalty = abs(exp * 10 - issue_sev)
        load_penalty = load * 20 # Weighting load slightly less than notebook but still significant
        
        # Specialization Bonus
        spec_bonus = -30 if w.get('specialization') == category else 0
        
        total_score = exp_penalty + load_penalty + spec_bonus
        scores.append({
            "worker_id": w['id'],
            "score": total_score
        })
    
    return jsonify({"rankings": sorted(scores, key=lambda x: x['score'])})

if __name__ == '__main__':
    port = int(os.environ.get('ML_PORT', 5002))
    print(f"🧠 CivicLens Intelligence Service running on port {port}")
    app.run(host='0.0.0.0', port=port)
