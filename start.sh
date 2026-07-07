#!/bin/bash
# ╔══════════════════════════════════════════════╗
# ║   MINI-ERP STARTUP SCRIPT                   ║
# ║   Backend: Spring Boot + PostgreSQL :8080    ║
# ║   Frontend: Vite + React :5173               ║
# ╚══════════════════════════════════════════════╝

set -e

# ─── Colors ───
RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ─── Paths ───
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
TOOLS_DIR="$HOME/tools"
JAVA_HOME="${JAVA_HOME:-$TOOLS_DIR/jdk21}"
NODE_HOME="$TOOLS_DIR/node-v24.13.1-linux-x64"
GRADLE_HOME="$TOOLS_DIR/gradle/gradle-8.12"

# Frontend: prefer Linux-native path for npm compatibility
FRONTEND_LINUX="$HOME/mini-erp-app"
if [ -d "$FRONTEND_LINUX/node_modules" ]; then
    FRONTEND_DIR="$FRONTEND_LINUX"
else
    FRONTEND_DIR="$SCRIPT_DIR"
fi

export JAVA_HOME
export PATH="$HOME/bin:$JAVA_HOME/bin:$GRADLE_HOME/bin:$NODE_HOME/bin:$PATH"

BACKEND_PORT=8080
FRONTEND_PORT=5173
PG_HOST=localhost
PG_PORT=5432
PG_DB=minierp

# ─── Banner ───
echo -e "${CYAN}"
echo "╔══════════════════════════════════════════════╗"
echo "║          MINI-ERP STARTUP                    ║"
echo "╠══════════════════════════════════════════════╣"
echo "║  Backend:  Spring Boot 3.4 + Java 21         ║"
echo "║  Database: PostgreSQL 16                     ║"
echo "║  Frontend: Vite + React + Tailwind           ║"
echo "╚══════════════════════════════════════════════╝"
echo -e "${NC}"

# ─── Pre-flight Checks ───
echo -e "${YELLOW}[1/5] Checking prerequisites...${NC}"

if [ ! -f "$JAVA_HOME/bin/java" ]; then
    echo -e "${RED}✗ Java 21 not found at $JAVA_HOME${NC}"
    exit 1
fi
echo -e "  ${GREEN}✓ Java $($JAVA_HOME/bin/java --version 2>&1 | head -1 | cut -d' ' -f2)${NC}"

if ! pg_isready -h $PG_HOST -p $PG_PORT -q 2>/dev/null; then
    echo -e "${RED}✗ PostgreSQL is not running on $PG_HOST:$PG_PORT${NC}"
    echo "  Start it with: sudo service postgresql start"
    exit 1
fi
echo -e "  ${GREEN}✓ PostgreSQL $PG_HOST:$PG_PORT (database: $PG_DB)${NC}"

if [ ! -f "$NODE_HOME/bin/node" ]; then
    echo -e "${RED}✗ Node.js not found at $NODE_HOME${NC}"
    exit 1
fi
echo -e "  ${GREEN}✓ Node.js $(node --version)${NC}"

# ─── Stop existing processes ───
echo ""
echo -e "${YELLOW}[2/5] Stopping existing processes...${NC}"

# Kill Spring Boot on our port
if ss -tlnp | grep -q ":$BACKEND_PORT "; then
    echo "  Stopping backend on port $BACKEND_PORT..."
    pkill -f "MiniErpApplication" 2>/dev/null || true
    sleep 2
    echo -e "  ${GREEN}✓ Backend stopped${NC}"
else
    echo -e "  ${GREEN}✓ No backend running${NC}"
fi

# Kill Vite on our port
if ss -tlnp | grep -q ":$FRONTEND_PORT "; then
    echo "  Stopping frontend on port $FRONTEND_PORT..."
    pkill -f "vite" 2>/dev/null || true
    sleep 1
    echo -e "  ${GREEN}✓ Frontend stopped${NC}"
else
    echo -e "  ${GREEN}✓ No frontend running${NC}"
fi

# ─── Start Backend ───
echo ""
echo -e "${YELLOW}[3/5] Starting backend (Spring Boot + PostgreSQL)...${NC}"

cd "$BACKEND_DIR"

# Ensure the prod config is used (default profile = PostgreSQL)
./gradlew bootRun > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
echo "  Backend PID: $BACKEND_PID"
echo "  Log: /tmp/backend.log"

# Wait for backend to be ready (max 7 minutes = 210 iterations × 2s)
echo -n "  Waiting for backend..."
for i in $(seq 1 210); do
    if curl -s http://localhost:$BACKEND_PORT/actuator/health 2>/dev/null | grep -q UP; then
        echo ""
        echo -e "  ${GREEN}✓ Backend ready in $((i * 2))s${NC}"
        break
    fi
    if [ $i -eq 210 ]; then
        echo ""
        echo -e "${RED}✗ Backend failed to start within 7 minutes${NC}"
        echo "  Check /tmp/backend.log for errors"
        exit 1
    fi
    echo -n "."
    sleep 2
done

# ─── Start Frontend ───
echo ""
echo -e "${YELLOW}[4/5] Starting frontend (Vite + React)...${NC}"

cd "$FRONTEND_DIR"
./node_modules/.bin/vite --host 0.0.0.0 > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
echo "  Frontend PID: $FRONTEND_PID"
echo "  Log: /tmp/frontend.log"

# Wait for frontend
echo -n "  Waiting for frontend..."
for i in $(seq 1 30); do
    if curl -s http://localhost:$FRONTEND_PORT/ > /dev/null 2>&1; then
        echo ""
        echo -e "  ${GREEN}✓ Frontend ready in $((i * 2))s${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo ""
        echo -e "${RED}✗ Frontend failed to start within 60s${NC}"
        echo "  Check /tmp/frontend.log for errors"
        exit 1
    fi
    echo -n "."
    sleep 2
done

# ─── Summary ───
echo ""
echo -e "${YELLOW}[5/5] Verifying integration...${NC}"

# Test proxy
PROXY_TEST=$(curl -s -X POST http://localhost:$FRONTEND_PORT/api/v1/auth/login \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"admin123"}' | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('success',False))" 2>/dev/null || echo "false")

if [ "$PROXY_TEST" = "True" ]; then
    echo -e "  ${GREEN}✓ Vite proxy → Backend API working${NC}"
else
    echo -e "  ${YELLOW}⚠ Frontend may need to reload${NC}"
fi

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║          ALL SYSTEMS READY                   ║${NC}"
echo -e "${GREEN}╠══════════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║                                              ║${NC}"
echo -e "${GREEN}║   Frontend:  http://localhost:$FRONTEND_PORT           ║${NC}"
echo -e "${GREEN}║   Backend:   http://localhost:$BACKEND_PORT           ║${NC}"
echo -e "${GREEN}║   Swagger:   http://localhost:$BACKEND_PORT/swagger-ui.html${NC}"
echo -e "${GREEN}║                                              ║${NC}"
echo -e "${GREEN}║   Login:     admin / admin123                ║${NC}"
echo -e "${GREEN}║                                              ║${NC}"
echo -e "${GREEN}║   Logs:      /tmp/backend.log                ║${NC}"
echo -e "${GREEN}║              /tmp/frontend.log               ║${NC}"
echo -e "${GREEN}║                                              ║${NC}"
echo -e "${GREEN}║   Stop:      pkill -f 'MiniErp\|vite'         ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════╝${NC}"
echo ""
echo "Backend PID:  $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "Press Ctrl+C to stop all services"

# Trap Ctrl+C to clean up
cleanup() {
    echo ""
    echo -e "${YELLOW}Shutting down...${NC}"
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    sleep 2
    # Force kill if still running
    kill -9 $BACKEND_PID 2>/dev/null
    kill -9 $FRONTEND_PID 2>/dev/null
    echo -e "${GREEN}All services stopped.${NC}"
    exit 0
}
trap cleanup SIGINT SIGTERM

# Wait for either process to exit
wait
