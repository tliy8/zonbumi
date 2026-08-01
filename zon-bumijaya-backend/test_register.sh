#!/bin/bash
curl -s -X POST -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"name":"TestUser","email":"test10@example.com","password":"password123"}' \
  http://127.0.0.1:8000/api/register
