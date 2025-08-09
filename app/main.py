from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

# Create the FastAPI application instance
app = FastAPI()

# --- Correct Paths ---
# The base directory is one level up from this file (main.py)
BASE_DIR = Path(__file__).resolve().parent.parent

# --- Mount Static Files ---
# Path to the 'static' folder: interactive-art/static
app.mount(
    "/static",
    StaticFiles(directory=BASE_DIR / "static"),
    name="static"
)

# --- Setup Templates ---
# Path to the 'templates' folder: interactive-art/templates
templates = Jinja2Templates(directory=BASE_DIR / "templates")


# --- Main Route to serve index.html ---
@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    return templates.TemplateResponse(
        name="index.html", 
        context={"request": request}
    )