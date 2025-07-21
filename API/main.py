from fastapi import FastAPI, Request  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from transformers import pipeline

app = FastAPI()

# Allow requests from React frontend (Vite default port)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model (you can try a larger one if RAM allows)
generator = pipeline('text-generation', model='EleutherAI/gpt-neo-125M')

@app.post("/generate")
async def generate(request: Request):
    data = await request.json()
    prompt = data.get("prompt", "").strip()

    if not prompt:
        return {"error": "Please provide a prompt."}

    # Improve instruction format
    enhanced_prompt = (
        f"You are a knowledgeable assistant. Provide a clear, direct answer to the following:\n"
        f"{prompt}\nAnswer:"
    )

    # Generate answer with lower randomness and moderate length
    result = generator(
        enhanced_prompt,
        max_length=180,
        do_sample=False,
        temperature=0.5,
        top_k=50
    )

    # Post-process output
    raw_output = result[0]['generated_text']
    cleaned_output = raw_output.replace(enhanced_prompt, "").strip()

    # Filter out repeated questions or noise
    lines = cleaned_output.splitlines()
    filtered_lines = [
        line.strip() for line in lines
        if not line.lower().startswith("question:") and not line.lower().startswith("q:") and prompt.lower() not in line.lower()
    ]
    final_output = "\n".join(filtered_lines).strip()

    return {"generated_text": final_output if final_output else "[No clear answer generated]"}
