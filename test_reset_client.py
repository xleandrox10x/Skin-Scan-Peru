import json
import urllib.request
import urllib.error

URL = 'http://localhost:5000/api/v1/auth/reset'
payload = {'email': 'test@example.com', 'password': 'Password1'}

data = json.dumps(payload).encode('utf-8')
req = urllib.request.Request(URL, data=data, headers={'Content-Type': 'application/json'})
try:
    with urllib.request.urlopen(req, timeout=10) as res:
        print('STATUS', res.status)
        print(res.read().decode('utf-8'))
except urllib.error.HTTPError as he:
    print('HTTP ERROR', he.code)
    try:
        print(he.read().decode('utf-8'))
    except Exception:
        print('No body')
except Exception as e:
    import traceback
    traceback.print_exc()
