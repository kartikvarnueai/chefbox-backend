
# Order Flow Verification Script

# 1. Dine-In Flow Test
echo "--- Testing Dine-In Flow ---"

# Step A: Create Order (Dine-in, Table 1, Status Pending)
ORDER_RES=$(curl -s -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "Type": "dine-in",
    "TableNumber": "T1",
    "TableId": 1,
    "Pax": 2,
    "Status": "pending",
    "Amount": 500,
    "Items": [{"id": 1, "quantity": 1}]
  }')

ORDER_ID=$(echo $ORDER_RES | grep -oP '(?<="Id":)[^,]*' | head -1)
echo "Created Order ID: $ORDER_ID"

# Step B: Create KOT
curl -s -X POST http://localhost:4000/api/orders/$ORDER_ID/kot \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"MenuItemId": 1, "Quantity": 1}]
  }' > /dev/null

# Step C: Verify Order is Preparing and Table is Running
ORDER_STATUS=$(curl -s http://localhost:4000/api/orders/$ORDER_ID | grep -oP '(?<="Status":)[^,]*')
TABLE_STATUS=$(curl -s http://localhost:4000/api/tables/1 | grep -oP '(?<="Status":)[^,]*')

echo "Order Status (expected 3): $ORDER_STATUS"
echo "Table Status (expected 5): $TABLE_STATUS"

# Step D: Print Bill (Status: bill-printed)
curl -s -X PUT http://localhost:4000/api/orders/$ORDER_ID \
  -H "Content-Type: application/json" \
  -d '{ "Status": "bill-printed" }' > /dev/null

# Step E: Verify Table is Bill-Printed
TABLE_STATUS_BILL=$(curl -s http://localhost:4000/api/tables/1 | grep -oP '(?<="Status":)[^,]*')
echo "Table Status after Bill (expected 4): $TABLE_STATUS_BILL"

# Step F: Complete Order (Status: completed, PaymentStatus: paid)
curl -s -X PUT http://localhost:4000/api/orders/$ORDER_ID \
  -H "Content-Type: application/json" \
  -d '{ "Status": "completed", "PaymentStatus": "paid" }' > /dev/null

# Step G: Verify Table is Empty
TABLE_STATUS_EMPTY=$(curl -s http://localhost:4000/api/tables/1 | grep -oP '(?<="Status":)[^,]*')
echo "Table Status after Payment (expected 1): $TABLE_STATUS_EMPTY"


# 2. Takeaway Flow Test (Auto-KOT)
echo ""
echo "--- Testing Takeaway Auto-KOT ---"

TAKEAWAY_RES=$(curl -s -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "Type": "takeaway",
    "Status": "confirmed",
    "PaymentStatus": "paid",
    "Amount": 300,
    "Items": [{"id": 2, "quantity": 1}]
  }')

TW_ID=$(echo $TAKEAWAY_RES | grep -oP '(?<="Id":)[^,]*' | head -1)
echo "Created Takeaway Order ID: $TW_ID"

# Verify KOT exists
KOT_RES=$(curl -s "http://localhost:4000/api/kots?OrderId=$TW_ID")
KOT_ID=$(echo $KOT_RES | grep -oP '(?<="Id":)[^,]*' | head -1)

if [ ! -z "$KOT_ID" ]; then
  echo "Auto-KOT Success! KOT ID: $KOT_ID"
else
  echo "Auto-KOT FAILED!"
fi
