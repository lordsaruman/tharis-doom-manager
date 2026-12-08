"""Formal schema check; requires Python jsonschema and Node.js."""
import json
import subprocess
from pathlib import Path
from copy import deepcopy
from jsonschema import Draft202012Validator
root = Path(__file__).resolve().parents[2]
schema = json.loads((root / "data/balance/contracts/evaluation-v0.1.schema.json").read_text())
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)
source = """import {createEvaluation} from './modules/balance/evaluation-contract.mjs';
const c={id:'fixture',type:'Criatura',attack:6,defense:5,life:8,extra:{tag:'preserve'}};
console.log(JSON.stringify([createEvaluation(c,'4.5'),createEvaluation({...c,attack:null},'4.5'),createEvaluation({...c,attack:0,defense:0,life:0},'4.5')]));"""
valid = json.loads(subprocess.check_output(["node","--input-type=module","-e",source],cwd=root,text=True))
for item in valid:
    validator.validate(item)
for key in ("contractVersion","card","balanceReport","scenario"):
    bad=deepcopy(valid[0]); del bad[key]
    assert not validator.is_valid(bad), key
for key,value in (("attack",11),("defense",1.5),("life","8")):
    bad=deepcopy(valid[0]); bad["card"][key]=value
    assert not validator.is_valid(bad), key
bad=deepcopy(valid[0]); bad["balanceReport"]["PB"]="19"
assert not validator.is_valid(bad)
print("Schema valid; 3 valid and 8 invalid fixtures passed.")
