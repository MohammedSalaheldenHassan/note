#!/usr/bin/env bash
set -euo pipefail

# Start server
node -r dotenv/config src/server.js &
SERVER_PID=$!

echo "Started server (pid=$SERVER_PID). Waiting for it to be ready..."

# wait for server
for i in {1..30}; do
  if curl --silent --fail http://localhost:8080/ >/dev/null 2>&1; then
    echo "Server is up"
    break
  fi
  sleep 1
done

EMAIL="e2e_$(date +%s)@example.com"
PASSWORD="TestPass123!"

echo "Registering user: $EMAIL"
REG_RESP=$(curl -s -X POST http://localhost:8080/api/v1/auth/register -H "Content-Type: application/json" -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
echo "Register response: $REG_RESP"

# login and extract token
LOGIN_RESP=$(curl -s -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
TOKEN=$(echo "$LOGIN_RESP" | node -e "let s='';process.stdin.on('data',c=>s+=c);process.stdin.on('end',()=>{try{const j=JSON.parse(s);console.log(j.token);}catch(e){console.error('LOGIN_PARSE_ERROR');process.exit(2)}})")

if [ -z "$TOKEN" ]; then
  echo "Failed to obtain token"
  kill $SERVER_PID
  exit 2
fi

echo "Obtained token: ${TOKEN:0:10}..."

# create a tiny PNG file
IMG_PATH="/tmp/e2e_test_img.png"
echo "Creating test image at $IMG_PATH"
printf 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=' | base64 --decode > "$IMG_PATH"

# create profile with image
PROFILE_RESP=$(curl -s -X POST http://localhost:8080/api/v1/profile -H "Authorization: Bearer $TOKEN" -F "userName=E2E User" -F "Bio=E2E test" -F "profileImage=@$IMG_PATH")
echo "Create profile response: $PROFILE_RESP"

# get profile
GET_PROFILE=$(curl -s -X GET http://localhost:8080/api/v1/profile -H "Authorization: Bearer $TOKEN")
echo "Get profile response: $GET_PROFILE"

# create note
CREATE_NOTE=$(curl -s -X POST http://localhost:8080/api/v1/note -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"title":"E2E note","content":"content"}')
echo "Create note response: $CREATE_NOTE"

NOTE_ID=$(echo "$CREATE_NOTE" | node -e "let s='';process.stdin.on('data',c=>s+=c);process.stdin.on('end',()=>{try{const j=JSON.parse(s);console.log(j.data && j.data.id);}catch(e){console.error('NOTE_PARSE_ERROR');}})")

# get notes
GET_NOTES=$(curl -s -X GET http://localhost:8080/api/v1/note -H "Authorization: Bearer $TOKEN")
echo "Get notes response: $GET_NOTES"

# update note if id present
if [ -n "$NOTE_ID" ]; then
  UPDATE_NOTE=$(curl -s -X PATCH http://localhost:8080/api/v1/note/$NOTE_ID -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"title":"Updated","isCompleted":"true"}')
  echo "Update note response: $UPDATE_NOTE"

  DELETE_NOTE=$(curl -s -X DELETE http://localhost:8080/api/v1/note/$NOTE_ID -H "Authorization: Bearer $TOKEN")
  echo "Delete note response: $DELETE_NOTE"
fi

# cleanup
kill $SERVER_PID || true
sleep 1

echo "E2E test finished"
exit 0
