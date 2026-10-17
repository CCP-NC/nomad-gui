#!/bin/bash

timeout=600                          # Timeout for healthcheck in seconds.
interval=10                          # Time between checks in seconds.
endTime=$(( $(date +%s) + timeout )) # Calculate end time.

check_health() {
    curl -s localhost:8000/-/health > /dev/null
}

while [ $(date +%s) -lt $endTime ]; do  # Loop until timeout has elapsed.
     if check_health; then
      echo "Health endpoint is responding correctly."
      exit 0
    else
      echo "Health endpoint is not responding. Retrying in $interval seconds ..."
      sleep "$interval"
    fi
done

echo "Timeout reached. Health endpoint did not respond within $timeout seconds."
exit 1
