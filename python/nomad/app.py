from fastapi import FastAPI

from .models import RootQuery, RootResponse

app = FastAPI()


@app.get("/")
async def root(query: RootQuery) -> RootResponse:
    return query
