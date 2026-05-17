"""
Generate Atypic Spectrum app logo (1024x1024) using Gemini Nano Banana.
Saves the result to /app/frontend/assets/images/icon.png (and a copy at /app/logo.png).
"""
import asyncio
import os
import base64
import sys
from dotenv import load_dotenv
from emergentintegrations.llm.chat import LlmChat, UserMessage

load_dotenv("/app/backend/.env")

PROMPT = (
    "A minimalist, soft, calming app icon designed for autistic and neurodivergent "
    "people, exactly 1024x1024 pixels, perfectly square. The icon represents "
    "'Atypic Spectrum': a delicate, abstract concentric circle / gentle radiating "
    "wave motif in soft violet (#A78BFA), centered on a deep midnight navy "
    "background (#0B1020). Add a soft pastel rainbow spectrum gradient (lavender, "
    "rose, peach, mint, sky blue) curving like a calm arc inside or beside the "
    "central shape, very subtle, low saturation, low contrast. Smooth rounded "
    "geometry, no text, no letters, no words, no faces, no human figures. "
    "Flat modern design, soft glow, balanced negative space, iOS app-icon ready "
    "(no rounded corners — full bleed square so iOS masks it). Premium, serene, "
    "neuro-inclusive aesthetic. High clarity at small sizes."
)


async def main():
    api_key = os.getenv("EMERGENT_LLM_KEY")
    if not api_key:
        print("ERROR: EMERGENT_LLM_KEY missing in /app/backend/.env")
        sys.exit(1)

    chat = LlmChat(
        api_key=api_key,
        session_id="atypic-spectrum-icon",
        system_message="You are an expert app icon designer.",
    )
    chat.with_model("gemini", "gemini-3.1-flash-image-preview").with_params(
        modalities=["image", "text"]
    )

    msg = UserMessage(text=PROMPT)
    text, images = await chat.send_message_multimodal_response(msg)
    print("Text response:", (text or "")[:200])

    if not images:
        print("ERROR: no image returned")
        sys.exit(1)

    out_paths = [
        "/app/frontend/assets/images/icon.png",
        "/app/logo.png",
    ]
    image_bytes = base64.b64decode(images[0]["data"])
    for p in out_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "wb") as f:
            f.write(image_bytes)
        print(f"Saved {p} ({len(image_bytes)} bytes)")


if __name__ == "__main__":
    asyncio.run(main())
