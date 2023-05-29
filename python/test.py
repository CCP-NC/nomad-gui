from typing import Optional
from pydantic import create_model, BaseModel


class Ref(BaseModel):
    apple: Optional[str]


Test = create_model("Test", apple=(Optional[str], None))

r = Ref()
print("###", r.dict())

a = Test()

print("###", a.dict())
