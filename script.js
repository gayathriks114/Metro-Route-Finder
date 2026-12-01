/**
 * ==============================================================================
 * METRO ROUTE FINDER – FEWEST STOPS
 * Data Structures & Applications Mini-Project (Graph, BFS, Queue)
 * 
 * Dataset: Bengaluru Metro (Namma Metro) Demonstration Network
 * Author: Antigravity Pair Programmer
 * ==============================================================================
 */

// Strict mode for cleaner code and prevention of silent errors
'use strict';

/* ==============================================================================
   PART 1: DATA STRUCTURE IMPLEMENTATION (QUEUE & GRAPH)
   ============================================================================== */

/**
 * ------------------------------------------------------------------------------
 * 1.1 CUSTOM QUEUE IMPLEMENTATION
 * ------------------------------------------------------------------------------
 * A FIFO (First-In, First-Out) linear data structure implemented manually
 * using an array without relying on external libraries.
 */
class MetroQueue {
  constructor() {
    // Array to store the queue elements
    this.items = [];
  }

  /**
   * Enqueue: Adds an element to the rear (end) of the queue.
   * @param {string} element - The station name to be added.
   */
  enqueue(element) {
    this.items.push(element);
  }

  /**
   * Dequeue: Removes and returns the front element from the queue.
   * If the queue is empty, returns null.
   * @returns {string|null} The front station name.
   */
  dequeue() {
    if (this.isEmpty()) {
      return null;
    }
    return this.items.shift();
  }

  /**
   * Peek: Returns the front element without removing it.
   * @returns {string|null}
   */
  peek() {
    return this.isEmpty() ? null : this.items[0];
  }

  /**
   * IsEmpty: Checks whether the queue contains any elements.
   * @returns {boolean} True if empty, false otherwise.
   */
  isEmpty() {
    return this.items.length === 0;
  }

  /**
   * Size: Returns the current number of elements in the queue.
   * @returns {number}
   */
  size() {
    return this.items.length;
  }

  /**
   * ToArray: Returns a shallow copy of the queue items.
   * Useful for step-by-step visualization and debugging.
   * @returns {Array<string>}
   */
  toArray() {
    return [...this.items];
  }

  /**
   * Clear: Resets the queue.
   */
  clear() {
    this.items = [];
  }
}

/**
 * ------------------------------------------------------------------------------
 * 1.2 GRAPH IMPLEMENTATION (ADJACENCY LIST)
 * ------------------------------------------------------------------------------
 * Represents the metro transit network as an unweighted, undirected graph:
 * - Vertices (Nodes): Metro Stations
 * - Edges (Connections): Direct metro lines connecting two stations
 * - Stored using an Adjacency List (Map of station name -> array of neighbors)
 */
class MetroGraph {
  constructor() {
    // Key: Station name (string), Value: Array of neighbor station names (string[])
    this.adjacencyList = new Map();
  }

  /**
   * Adds a new vertex (station) to the graph.
   * @param {string} station - Station name.
   */
  addStation(station) {
    if (!this.adjacencyList.has(station)) {
      this.adjacencyList.set(station, []);
    }
  }

  /**
   * Adds an undirected edge (connection) between two stations.
   * Since metro tracks permit travel in both directions, connection is bidirectional.
   * @param {string} station1
   * @param {string} station2
   */
  addConnection(station1, station2) {
    // Ensure both vertices exist in the adjacency list
    this.addStation(station1);
    this.addStation(station2);

    // Add station2 to station1's neighbors list if not already present
    if (!this.adjacencyList.get(station1).includes(station2)) {
      this.adjacencyList.get(station1).push(station2);
    }

    // Add station1 to station2's neighbors list if not already present
    if (!this.adjacencyList.get(station2).includes(station1)) {
      this.adjacencyList.get(station2).push(station1);
    }
  }

  /**
   * Retrieves all directly connected neighbors of a given station.
   * @param {string} station
   * @returns {Array<string>}
   */
  getNeighbors(station) {
    return this.adjacencyList.get(station) || [];
  }

  /**
   * Checks whether a station exists in the graph.
   * @param {string} station
   * @returns {boolean}
   */
  hasStation(station) {
    return this.adjacencyList.has(station);
  }

  /**
   * Returns a sorted list of all station names in the graph.
   * @returns {Array<string>}
   */
  getAllStations() {
    return Array.from(this.adjacencyList.keys()).sort();
  }

  /**
   * Returns the internal adjacency list map.
   * @returns {Map<string, Array<string>>}
   */
  getAdjacencyList() {
    return this.adjacencyList;
  }
}

/* ==============================================================================
   PART 2: BREADTH-FIRST SEARCH (BFS) ALGORITHM
   ============================================================================== */

/**
 * Executes Breadth-First Search on the unweighted metro graph to find the
 * route with the FEWEST STOPS between startStation and destinationStation.
 * 
 * Also captures granular step-by-step state for visualization purposes.
 * 
 * @param {MetroGraph} graph - The populated metro graph.
 * @param {string} startStation - Origin vertex.
 * @param {string} destinationStation - Target vertex.
 * @returns {object} Result object containing route, stats, and recorded trace steps.
 */
function findShortestRouteBFS(graph, startStation, destinationStation) {
  // Validate that both stations exist in the graph
  if (!graph.hasStation(startStation) || !graph.hasStation(destinationStation)) {
    return {
      success: false,
      message: "One or both selected stations are invalid or do not exist in the network.",
      path: [],
      steps: []
    };
  }

  // Special Case: Source and Destination are identical
  if (startStation === destinationStation) {
    return {
      success: true,
      sameStation: true,
      message: `Origin and Destination are the same station ("${startStation}"). You are already at your destination (0 stops required).`,
      path: [startStation],
      totalStops: 0,
      stationsCount: 1,
      visitedCount: 1,
      steps: [{
        stepNumber: 1,
        action: "SAME_STATION",
        currentStation: startStation,
        examiningNeighbor: null,
        queueState: [],
        visitedState: [startStation],
        parentMap: { [startStation]: null },
        description: `Source and Destination are both "${startStation}". 0 stops needed.`
      }]
    };
  }

  // 1. Initialize custom FIFO Queue
  const queue = new MetroQueue();

  // 2. Visited Set to avoid exploring already-visited stations and prevent cycles
  const visited = new Set();

  // 3. Parent Map to reconstruct the shortest path: key = child station, value = parent station
  const parent = new Map();

  // 4. Array to record granular execution steps for the visualizer
  const steps = [];
  let stepNumber = 0;

  // Enqueue the starting station and mark it as visited
  queue.enqueue(startStation);
  visited.add(startStation);
  parent.set(startStation, null); // Origin has no parent

  // Record initial step
  steps.push({
    stepNumber: ++stepNumber,
    action: "INIT",
    currentStation: null,
    examiningNeighbor: null,
    queueState: queue.toArray(),
    visitedState: Array.from(visited),
    parentMap: Object.fromEntries(parent),
    description: `Initialized BFS. Enqueued origin station "${startStation}" into the Queue and marked as Visited.`
  });

  let targetFound = false;
  let stationsExploredCount = 0;

  // BFS Loop: Continues while there are stations left in the Queue
  while (!queue.isEmpty()) {
    // Dequeue the front station from the queue
    const current = queue.dequeue();
    stationsExploredCount++;

    steps.push({
      stepNumber: ++stepNumber,
      action: "DEQUEUE",
      currentStation: current,
      examiningNeighbor: null,
      queueState: queue.toArray(),
      visitedState: Array.from(visited),
      parentMap: Object.fromEntries(parent),
      description: `Dequeued "${current}" from the front of the queue to inspect its connected neighbors.`
    });

    // Check if the current station is our destination
    if (current === destinationStation) {
      targetFound = true;
      steps.push({
        stepNumber: ++stepNumber,
        action: "TARGET_REACHED",
        currentStation: current,
        examiningNeighbor: null,
        queueState: queue.toArray(),
        visitedState: Array.from(visited),
        parentMap: Object.fromEntries(parent),
        description: `Target destination "${destinationStation}" reached! BFS guarantees this is the route with fewest stops.`
      });
      break;
    }

    // Inspect all direct neighbors of the current station
    const neighbors = graph.getNeighbors(current);

    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        // Mark neighbor as visited so it won't be processed again
        visited.add(neighbor);

        // Record parent relationship for path reconstruction
        parent.set(neighbor, current);

        // Enqueue the unvisited neighbor to explore its connections later
        queue.enqueue(neighbor);

        steps.push({
          stepNumber: ++stepNumber,
          action: "ENQUEUE_NEIGHBOR",
          currentStation: current,
          examiningNeighbor: neighbor,
          queueState: queue.toArray(),
          visitedState: Array.from(visited),
          parentMap: Object.fromEntries(parent),
          description: `Discovered unvisited neighbor "${neighbor}". Marked as visited, set parent["${neighbor}"] = "${current}", and enqueued to rear of queue.`
        });
      } else {
        // Neighbor already visited; skip to prevent redundant work or infinite cycles
        steps.push({
          stepNumber: ++stepNumber,
          action: "SKIP_NEIGHBOR",
          currentStation: current,
          examiningNeighbor: neighbor,
          queueState: queue.toArray(),
          visitedState: Array.from(visited),
          parentMap: Object.fromEntries(parent),
          description: `Neighbor "${neighbor}" is already in the Visited set. Skipping to avoid cycles.`
        });
      }
    }
  }

  // If queue became empty without finding the target, stations are disconnected
  if (!targetFound) {
    return {
      success: false,
      message: `No route available between "${startStation}" and "${destinationStation}".`,
      path: [],
      steps: steps
    };
  }

  // Reconstruct path by backtracking using the Parent map
  const path = [];
  let curr = destinationStation;

  while (curr !== null) {
    path.push(curr);
    curr = parent.get(curr);
  }

  // Reverse the path to get forward order: [startStation, ..., destinationStation]
  path.reverse();

  // Number of stops = number of transitions between stations (path.length - 1)
  const totalStops = path.length - 1;

  return {
    success: true,
    sameStation: false,
    message: "Shortest route successfully calculated using BFS.",
    path: path,
    totalStops: totalStops,
    stationsCount: path.length,
    visitedCount: stationsExploredCount,
    parentMap: Object.fromEntries(parent),
    steps: steps
  };
}

/* ==============================================================================
   PART 3: SAMPLE METRO DATASET & NETWORK TOPOLOGY
   ============================================================================== */

/**
 * Station Metadata:
 * Line assignments, coordinates for the interactive SVG map, and interchange designations.
 * 
 * Simplified demonstration model of Bengaluru Namma Metro:
 * - Purple Line: Whitefield to Vijayanagar
 * - Green Line: Peenya to Silk Institute
 * - Majestic: Central Interchange connecting both lines
 */
const METRO_STATIONS = {
  // --- Purple Line Stations ---
  "Whitefield": {
    line: "Purple",
    lineName: "Purple Line",
    isInterchange: false,
    x: 930,
    y: 280,
    labelPos: "bottom"
  },
  "Hopefarm": {
    line: "Purple",
    lineName: "Purple Line",
    isInterchange: false,
    x: 840,
    y: 280,
    labelPos: "top"
  },
  "Kadugodi": {
    line: "Purple",
    lineName: "Purple Line",
    isInterchange: false,
    x: 760,
    y: 280,
    labelPos: "bottom"
  },
  "KR Puram": {
    line: "Purple",
    lineName: "Purple Line",
    isInterchange: false,
    x: 680,
    y: 280,
    labelPos: "top"
  },
  "Baiyappanahalli": {
    line: "Purple",
    lineName: "Purple Line",
    isInterchange: false,
    x: 600,
    y: 280,
    labelPos: "bottom"
  },
  "Indiranagar": {
    line: "Purple",
    lineName: "Purple Line",
    isInterchange: false,
    x: 520,
    y: 280,
    labelPos: "top"
  },
  "MG Road": {
    line: "Purple",
    lineName: "Purple Line",
    isInterchange: false,
    x: 440,
    y: 280,
    labelPos: "bottom"
  },
  "Cubbon Park": {
    line: "Purple",
    lineName: "Purple Line",
    isInterchange: false,
    x: 370,
    y: 280,
    labelPos: "top"
  },
  "Majestic": {
    line: "Interchange",
    lineName: "Interchange (Purple & Green)",
    isInterchange: true,
    x: 280,
    y: 280,
    labelPos: "top-left"
  },
  "Vijayanagar": {
    line: "Purple",
    lineName: "Purple Line",
    isInterchange: false,
    x: 140,
    y: 280,
    labelPos: "bottom"
  },

  // --- Green Line Stations ---
  "Peenya": {
    line: "Green",
    lineName: "Green Line",
    isInterchange: false,
    x: 280,
    y: 80,
    labelPos: "right"
  },
  "Yeshwanthpur": {
    line: "Green",
    lineName: "Green Line",
    isInterchange: false,
    x: 280,
    y: 175,
    labelPos: "right"
  },
  "Lalbagh": {
    line: "Green",
    lineName: "Green Line",
    isInterchange: false,
    x: 280,
    y: 365,
    labelPos: "right"
  },
  "Jayanagar": {
    line: "Green",
    lineName: "Green Line",
    isInterchange: false,
    x: 280,
    y: 435,
    labelPos: "right"
  },
  "RV Road": {
    line: "Green",
    lineName: "Green Line",
    isInterchange: false,
    x: 280,
    y: 505,
    labelPos: "right"
  },
  "Silk Institute": {
    line: "Green",
    lineName: "Green Line",
    isInterchange: false,
    x: 280,
    y: 575,
    labelPos: "right"
  }
};

/**
 * Direct connections between adjacent stations.
 */
const METRO_CONNECTIONS = [
  // Purple Line Track Connections
  ["Whitefield", "Hopefarm"],
  ["Hopefarm", "Kadugodi"],
  ["Kadugodi", "KR Puram"],
  ["KR Puram", "Baiyappanahalli"],
  ["Baiyappanahalli", "Indiranagar"],
  ["Indiranagar", "MG Road"],
  ["MG Road", "Cubbon Park"],
  ["Cubbon Park", "Majestic"],
  ["Majestic", "Vijayanagar"],

  // Green Line Track Connections
  ["Peenya", "Yeshwanthpur"],
  ["Yeshwanthpur", "Majestic"],
  ["Majestic", "Lalbagh"],
  ["Lalbagh", "Jayanagar"],
  ["Jayanagar", "RV Road"],
  ["RV Road", "Silk Institute"]
];

/* ==============================================================================
   PART 4: APPLICATION INITIALIZATION & GRAPH POPULATION
   ============================================================================== */

// Global graph instance
const bengaluruMetroGraph = new MetroGraph();

// Initialize graph with vertices and connections
function initializeMetroGraph() {
  // Add all vertices
  for (const stationName of Object.keys(METRO_STATIONS)) {
    bengaluruMetroGraph.addStation(stationName);
  }

  // Add all edges (connections)
  for (const [s1, s2] of METRO_CONNECTIONS) {
    bengaluruMetroGraph.addConnection(s1, s2);
  }

  console.log("Metro Graph initialized with 16 stations and 15 connections.");
}

/* ==============================================================================
   PART 5: UI CONTROLLER & EVENT LISTENERS
   ============================================================================== */

// State for visualizer playback
let currentBfsResult = null;
let currentVizStep = 0;
let vizTimer = null;
let isPlaying = false;

// DOM Elements cache
const DOM = {
  sourceSelect: document.getElementById("sourceStation"),
  destSelect: document.getElementById("destStation"),
  sourceMeta: document.getElementById("sourceMeta"),
  destMeta: document.getElementById("destMeta"),
  swapBtn: document.getElementById("swapBtn"),
  routeForm: document.getElementById("routeForm"),
  resetBtn: document.getElementById("resetBtn"),

  // Results
  resultsCard: document.getElementById("resultsCard"),
  resultsEmpty: document.getElementById("resultsEmpty"),
  resultsContent: document.getElementById("resultsContent"),
  statusAlert: document.getElementById("statusAlert"),
  statStops: document.getElementById("statStops"),
  statStationsCount: document.getElementById("statStationsCount"),
  statVisited: document.getElementById("statVisited"),
  statInterchange: document.getElementById("statInterchange"),
  statInterchangeDesc: document.getElementById("statInterchangeDesc"),
  routeSummaryBar: document.getElementById("routeSummaryBar"),
  stationTimeline: document.getElementById("stationTimeline"),
  jumpToVizBtn: document.getElementById("jumpToVizBtn"),

  // Map SVG
  metroMapSvg: document.getElementById("metroMapSvg"),
  mapEdgesGroup: document.getElementById("mapEdgesGroup"),
  mapActiveEdgesGroup: document.getElementById("mapActiveEdgesGroup"),
  mapNodesGroup: document.getElementById("mapNodesGroup"),
  mapLabelsGroup: document.getElementById("mapLabelsGroup"),
  mapTooltip: document.getElementById("mapTooltip"),
  resetMapZoomBtn: document.getElementById("resetMapZoomBtn"),

  // Visualizer Controls
  vizFirstBtn: document.getElementById("vizFirstBtn"),
  vizPrevBtn: document.getElementById("vizPrevBtn"),
  vizPlayBtn: document.getElementById("vizPlayBtn"),
  vizNextBtn: document.getElementById("vizNextBtn"),
  vizLastBtn: document.getElementById("vizLastBtn"),
  vizSpeedSelect: document.getElementById("vizSpeedSelect"),
  stepCounterText: document.getElementById("stepCounterText"),
  vizProgressFill: document.getElementById("vizProgressFill"),
  narrativeTag: document.getElementById("narrativeTag"),
  narrativeText: document.getElementById("narrativeText"),

  // Visualizer Panels
  queueTrack: document.getElementById("queueTrack"),
  queueSizeBadge: document.getElementById("queueSizeBadge"),
  currentStationBadge: document.getElementById("currentStationBadge"),
  currentNeighborBadge: document.getElementById("currentNeighborBadge"),
  visitedChipsContainer: document.getElementById("visitedChipsContainer"),
  visitedSizeBadge: document.getElementById("visitedSizeBadge"),
  parentTableBody: document.getElementById("parentTableBody"),
  parentSizeBadge: document.getElementById("parentSizeBadge"),
  toggleTraceTableBtn: document.getElementById("toggleTraceTableBtn"),
  traceTableWrapper: document.getElementById("traceTableWrapper"),
  traceFullTableBody: document.getElementById("traceFullTableBody"),

  // Presets & Accordion
  presetButtons: document.getElementById("presetButtons"),
  adjStationChips: document.getElementById("adjStationChips"),
  adjSelectedTitle: document.getElementById("adjSelectedTitle"),
  adjConnectionsList: document.getElementById("adjConnectionsList"),
  vivaAccordion: document.getElementById("vivaAccordion")
};

/**
 * Populates station dropdown select elements.
 */
function populateDropdowns() {
  const stations = bengaluruMetroGraph.getAllStations();

  // Create optgroups for lines
  const purpleStations = stations.filter(s => METRO_STATIONS[s].line === "Purple");
  const greenStations = stations.filter(s => METRO_STATIONS[s].line === "Green");
  const interchangeStations = stations.filter(s => METRO_STATIONS[s].line === "Interchange");

  function createOptGroup(label, stationList) {
    const group = document.createElement("optgroup");
    group.label = label;
    for (const station of stationList) {
      const option = document.createElement("option");
      option.value = station;
      option.textContent = station;
      group.appendChild(option);
    }
    return group;
  }

  // Helper to populate a select element
  function setupSelect(selectEl) {
    // Keep the first disabled option
    selectEl.innerHTML = `<option value="" disabled selected>-- Select Station --</option>`;
    selectEl.appendChild(createOptGroup("⭐ Interchange Station", interchangeStations));
    selectEl.appendChild(createOptGroup("🟣 Purple Line", purpleStations));
    selectEl.appendChild(createOptGroup("🟢 Green Line", greenStations));
  }

  setupSelect(DOM.sourceSelect);
  setupSelect(DOM.destSelect);
}

/**
 * Updates station description/line tags under dropdowns.
 */
function updateDropdownMeta() {
  const src = DOM.sourceSelect.value;
  const dst = DOM.destSelect.value;

  if (src && METRO_STATIONS[src]) {
    const meta = METRO_STATIONS[src];
    DOM.sourceMeta.textContent = `${meta.lineName} ${meta.isInterchange ? "★ Interchange" : ""}`;
  } else {
    DOM.sourceMeta.textContent = "Select starting station";
  }

  if (dst && METRO_STATIONS[dst]) {
    const meta = METRO_STATIONS[dst];
    DOM.destMeta.textContent = `${meta.lineName} ${meta.isInterchange ? "★ Interchange" : ""}`;
  } else {
    DOM.destMeta.textContent = "Select destination station";
  }
}

/**
 * Swaps source and destination dropdown selections.
 */
function handleSwap() {
  const currentSrc = DOM.sourceSelect.value;
  const currentDst = DOM.destSelect.value;

  DOM.sourceSelect.value = currentDst;
  DOM.destSelect.value = currentSrc;
  updateDropdownMeta();

  // If both were selected, recalculate route immediately
  if (currentSrc && currentDst) {
    executeRouteSearch();
  }
}

/* ==============================================================================
   PART 6: SVG METRO MAP RENDERING & HIGHLIGHTING
   ============================================================================== */

/**
 * Renders the static metro network onto the SVG element.
 */
function renderMetroSvgMap() {
  DOM.mapEdgesGroup.innerHTML = "";
  DOM.mapNodesGroup.innerHTML = "";
  DOM.mapLabelsGroup.innerHTML = "";

  // 1. Draw Edges (Track Connections)
  for (const [s1, s2] of METRO_CONNECTIONS) {
    const node1 = METRO_STATIONS[s1];
    const node2 = METRO_STATIONS[s2];
    if (!node1 || !node2) continue;

    const lineClass = (node1.line === "Green" && node2.line === "Green") ? "edge-green" : "edge-purple";

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", node1.x);
    line.setAttribute("y1", node1.y);
    line.setAttribute("x2", node2.x);
    line.setAttribute("y2", node2.y);
    line.setAttribute("class", `metro-edge ${lineClass}`);
    line.setAttribute("data-edge", `${s1}--${s2}`);
    DOM.mapEdgesGroup.appendChild(line);
  }

  // 2. Draw Nodes (Stations) & Labels
  for (const [name, meta] of Object.entries(METRO_STATIONS)) {
    const gNode = document.createElementNS("http://www.w3.org/2000/svg", "g");
    gNode.setAttribute("class", "station-node-group");
    gNode.setAttribute("data-station", name);

    // Station Circle
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", meta.x);
    circle.setAttribute("cy", meta.y);
    circle.setAttribute("class", "station-circle");

    if (meta.isInterchange) {
      // Larger circle with gold/yellow border for Majestic interchange
      circle.setAttribute("r", 10);
      circle.setAttribute("fill", "#ffffff");
      circle.setAttribute("stroke", "#f59e0b");
      circle.setAttribute("stroke-width", "5");
    } else {
      circle.setAttribute("r", 6.5);
      circle.setAttribute("fill", "#ffffff");
      const strokeColor = meta.line === "Purple" ? "#7b1fa2" : "#008751";
      circle.setAttribute("stroke", strokeColor);
      circle.setAttribute("stroke-width", "3.5");
    }

    gNode.appendChild(circle);

    // Station Label
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.textContent = name;
    text.setAttribute("class", `station-label ${meta.isInterchange ? "interchange-label" : ""}`);

    // Stagger label positions according to metadata for maximum readability
    if (meta.labelPos === "top") {
      text.setAttribute("x", meta.x);
      text.setAttribute("y", meta.y - 14);
      text.setAttribute("text-anchor", "middle");
    } else if (meta.labelPos === "bottom") {
      text.setAttribute("x", meta.x);
      text.setAttribute("y", meta.y + 20);
      text.setAttribute("text-anchor", "middle");
    } else if (meta.labelPos === "right") {
      text.setAttribute("x", meta.x + 16);
      text.setAttribute("y", meta.y + 4);
      text.setAttribute("text-anchor", "start");
    } else if (meta.labelPos === "top-left") {
      text.setAttribute("x", meta.x - 16);
      text.setAttribute("y", meta.y - 14);
      text.setAttribute("text-anchor", "end");
    }

    // Attach interactive hover & click listeners to nodes
    gNode.addEventListener("mouseenter", (e) => showMapTooltip(e, name));
    gNode.addEventListener("mouseleave", hideMapTooltip);
    gNode.addEventListener("click", () => handleMapStationClick(name));

    DOM.mapNodesGroup.appendChild(gNode);
    DOM.mapLabelsGroup.appendChild(text);
  }
}

/**
 * Handles station node click on SVG map to set as Origin or Destination.
 */
function handleMapStationClick(stationName) {
  const currentSrc = DOM.sourceSelect.value;
  const currentDst = DOM.destSelect.value;

  if (!currentSrc || (currentSrc && currentDst)) {
    // Set as new source
    DOM.sourceSelect.value = stationName;
    DOM.destSelect.value = "";
  } else if (currentSrc && !currentDst) {
    if (currentSrc === stationName) {
      // Reset destination if same
      DOM.destSelect.value = stationName;
    } else {
      DOM.destSelect.value = stationName;
    }
  }

  updateDropdownMeta();

  // If both now selected, automatically calculate route
  if (DOM.sourceSelect.value && DOM.destSelect.value) {
    executeRouteSearch();
  }
}

/**
 * Shows tooltip on map node hover.
 */
function showMapTooltip(event, stationName) {
  const meta = METRO_STATIONS[stationName];
  const neighbors = bengaluruMetroGraph.getNeighbors(stationName);

  const rect = DOM.metroMapSvg.getBoundingClientRect();
  const scaleX = rect.width / 1020;
  const scaleY = rect.height / 620;

  const clientX = rect.left + meta.x * scaleX;
  const clientY = rect.top + meta.y * scaleY;

  DOM.mapTooltip.innerHTML = `
    <strong>${stationName}</strong> (${meta.lineName})<br>
    <small>Direct Connections: ${neighbors.join(", ")}</small><br>
    <span style="font-size:0.7rem; color:#86efac;">💡 Click to set as route endpoint</span>
  `;

  DOM.mapTooltip.style.left = `${clientX}px`;
  DOM.mapTooltip.style.top = `${clientY}px`;
  DOM.mapTooltip.classList.remove("hidden");
}

function hideMapTooltip() {
  DOM.mapTooltip.classList.add("hidden");
}

/**
 * Highlights calculated path on the SVG map.
 * @param {Array<string>} path
 */
function highlightMapRoute(path) {
  DOM.mapActiveEdgesGroup.innerHTML = "";

  // Reset node classes
  const allNodes = DOM.mapNodesGroup.querySelectorAll(".station-node-group");
  allNodes.forEach(node => {
    node.classList.remove("active-path-node", "start-path-node", "end-path-node");
  });

  const allEdges = DOM.mapEdgesGroup.querySelectorAll(".metro-edge");
  allEdges.forEach(edge => edge.classList.remove("dimmed"));

  if (!path || path.length === 0) return;

  // Dim inactive edges if path has multiple stations
  if (path.length > 1) {
    allEdges.forEach(edge => edge.classList.add("dimmed"));
  }

  // Highlight active path edges
  for (let i = 0; i < path.length - 1; i++) {
    const s1 = path[i];
    const s2 = path[i + 1];
    const node1 = METRO_STATIONS[s1];
    const node2 = METRO_STATIONS[s2];

    const activeLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    activeLine.setAttribute("x1", node1.x);
    activeLine.setAttribute("y1", node1.y);
    activeLine.setAttribute("x2", node2.x);
    activeLine.setAttribute("y2", node2.y);
    activeLine.setAttribute("class", "metro-edge active-route-edge");
    DOM.mapActiveEdgesGroup.appendChild(activeLine);
  }

  // Highlight active path stations
  path.forEach((stationName, idx) => {
    const nodeEl = DOM.mapNodesGroup.querySelector(`[data-station="${stationName}"]`);
    if (nodeEl) {
      if (idx === 0) {
        nodeEl.classList.add("start-path-node");
      } else if (idx === path.length - 1) {
        nodeEl.classList.add("end-path-node");
      } else {
        nodeEl.classList.add("active-path-node");
      }
    }
  });
}

/* ==============================================================================
   PART 7: RESULTS DISPLAY & ROUTE ITINERARY
   ============================================================================== */

/**
 * Form submission handler to calculate shortest route.
 */
function handleRouteSubmit(e) {
  if (e) e.preventDefault();
  executeRouteSearch();
}

/**
 * Core function that executes BFS route calculation and updates UI.
 */
function executeRouteSearch() {
  const source = DOM.sourceSelect.value;
  const destination = DOM.destSelect.value;

  // Reset previous alerts
  DOM.statusAlert.classList.add("hidden");
  DOM.statusAlert.className = "status-alert hidden";

  if (!source || !destination) {
    showAlert("Please select both a starting metro station and a destination station.", "error");
    return;
  }

  // Execute BFS Algorithm
  const result = findShortestRouteBFS(bengaluruMetroGraph, source, destination);
  currentBfsResult = result;

  if (!result.success) {
    showAlert(result.message, "error");
    DOM.resultsContent.classList.add("hidden");
    DOM.resultsEmpty.classList.remove("hidden");
    highlightMapRoute([]);
    return;
  }

  // Check special case: Same station
  if (result.sameStation) {
    showAlert(`Source and Destination are both <strong>"${source}"</strong>. You are already at your destination (0 stops).`, "info");
    displayResults(result);
    highlightMapRoute(result.path);
    initVisualizerWithResult(result);
    return;
  }

  // Successful route calculation
  displayResults(result);
  highlightMapRoute(result.path);
  initVisualizerWithResult(result);
}

/**
 * Shows an alert banner inside the results card.
 */
function showAlert(message, type) {
  DOM.statusAlert.innerHTML = message;
  DOM.statusAlert.classList.remove("hidden");
  DOM.statusAlert.classList.add(type === "error" ? "status-alert-error" : "status-alert-info");
}

/**
 * Displays route calculation summary and step-by-step timeline.
 */
function displayResults(result) {
  DOM.resultsEmpty.classList.add("hidden");
  DOM.resultsContent.classList.remove("hidden");

  // Populate Statistics
  DOM.statStops.textContent = result.totalStops;
  DOM.statStationsCount.textContent = result.stationsCount;
  DOM.statVisited.textContent = result.visitedCount;

  // Analyze Interchanges (e.g. crossing via Majestic)
  let interchangeOccurred = false;
  let interchangeStationName = "";
  let interchangeFromLine = "";
  let interchangeToLine = "";

  for (let i = 0; i < result.path.length - 1; i++) {
    const currMeta = METRO_STATIONS[result.path[i]];
    const nextMeta = METRO_STATIONS[result.path[i + 1]];

    if (currMeta.line !== nextMeta.line && (currMeta.line !== "Interchange" && nextMeta.line !== "Interchange")) {
      interchangeOccurred = true;
    }
    if (result.path[i] === "Majestic" && i > 0 && i < result.path.length - 1) {
      interchangeOccurred = true;
      interchangeStationName = "Majestic";
      interchangeFromLine = METRO_STATIONS[result.path[i - 1]].lineName;
      interchangeToLine = METRO_STATIONS[result.path[i + 1]].lineName;
    }
  }

  if (interchangeOccurred) {
    DOM.statInterchange.textContent = "1 Transfer";
    DOM.statInterchangeDesc.textContent = `At ${interchangeStationName || "Majestic"}`;
  } else {
    DOM.statInterchange.textContent = "0 Transfers";
    DOM.statInterchangeDesc.textContent = "Direct Single Line";
  }

  // Route Summary Sentence
  const startStation = result.path[0];
  const endStation = result.path[result.path.length - 1];
  DOM.routeSummaryBar.innerHTML = `
    Shortest route from <strong>${startStation}</strong> to <strong>${endStation}</strong> 
    takes <strong>${result.totalStops} stop${result.totalStops === 1 ? '' : 's'}</strong> 
    across <strong>${result.stationsCount} station vertices</strong>.
  `;

  // Render Station-by-Station Timeline
  DOM.stationTimeline.innerHTML = "";

  result.path.forEach((station, index) => {
    const meta = METRO_STATIONS[station];
    const isStart = index === 0;
    const isEnd = index === result.path.length - 1;
    const isInterchange = meta.isInterchange;

    let nodeModifierClass = "";
    if (isStart) nodeModifierClass = "start-node";
    else if (isEnd) nodeModifierClass = "end-node";
    else if (isInterchange) nodeModifierClass = "interchange-node";

    let lineBadgeClass = meta.line === "Purple" ? "line-purple" : (meta.line === "Green" ? "line-green" : "line-interchange");

    const timelineItem = document.createElement("div");
    timelineItem.className = `timeline-item ${nodeModifierClass}`;

    let interchangeAlertHtml = "";
    if (isInterchange && !isStart && !isEnd && interchangeOccurred) {
      interchangeAlertHtml = `
        <div class="interchange-alert">
          <span>🔄 Interchange: Transfer between ${interchangeFromLine} and ${interchangeToLine}</span>
        </div>
      `;
    }

    timelineItem.innerHTML = `
      <div class="timeline-node" title="${station}"></div>
      <div class="timeline-card">
        <div class="station-name-wrap">
          <span class="station-index-badge">${index + 1}</span>
          <span class="station-name">${station}</span>
          ${isStart ? '<span class="line-badge" style="background:#dcfce7; color:#15803d;">ORIGIN</span>' : ''}
          ${isEnd ? '<span class="line-badge" style="background:#fee2e2; color:#b91c1c;">DESTINATION</span>' : ''}
        </div>
        <span class="line-badge ${lineBadgeClass}">${meta.lineName}</span>
      </div>
      ${interchangeAlertHtml}
    `;

    DOM.stationTimeline.appendChild(timelineItem);
  });
}

/**
 * Resets the application state to default.
 */
function handleReset() {
  DOM.sourceSelect.value = "";
  DOM.destSelect.value = "";
  updateDropdownMeta();

  DOM.resultsEmpty.classList.remove("hidden");
  DOM.resultsContent.classList.add("hidden");
  DOM.statusAlert.classList.add("hidden");

  currentBfsResult = null;
  highlightMapRoute([]);
  pauseVisualizer();
  resetVisualizerPanels();
}

/* ==============================================================================
   PART 8: STEP-BY-STEP BFS & QUEUE VISUALIZER CONTROLLER
   ============================================================================== */

/**
 * Initializes the visualizer with the steps of the newly computed BFS.
 */
function initVisualizerWithResult(result) {
  pauseVisualizer();
  currentVizStep = 0;

  if (!result || !result.steps || result.steps.length === 0) {
    resetVisualizerPanels();
    return;
  }

  populateTraceFullTable(result.steps);
  renderVisualizerStep(0);
}

/**
 * Renders a specific BFS trace step in the 4 visual panels.
 */
function renderVisualizerStep(stepIdx) {
  if (!currentBfsResult || !currentBfsResult.steps || currentBfsResult.steps.length === 0) return;

  const totalSteps = currentBfsResult.steps.length;
  currentVizStep = Math.max(0, Math.min(stepIdx, totalSteps - 1));
  const step = currentBfsResult.steps[currentVizStep];

  // Update Step Counter & Progress Track
  DOM.stepCounterText.textContent = `Step ${currentVizStep + 1} of ${totalSteps}`;
  const progressPercent = ((currentVizStep + 1) / totalSteps) * 100;
  DOM.vizProgressFill.style.width = `${progressPercent}%`;

  // Update Narrative Commentary
  DOM.narrativeTag.textContent = step.action;
  DOM.narrativeText.textContent = step.description;

  // Panel 1: Queue (FIFO) Visualizer
  DOM.queueTrack.innerHTML = "";
  DOM.queueSizeBadge.textContent = `Size: ${step.queueState.length}`;

  if (step.queueState.length === 0) {
    DOM.queueTrack.innerHTML = `<div class="queue-empty-msg">Queue is empty</div>`;
  } else {
    step.queueState.forEach((station, idx) => {
      const itemEl = document.createElement("div");
      itemEl.className = "queue-item";
      itemEl.textContent = station;
      if (idx === 0) {
        itemEl.title = "Front of Queue (Next to be Dequeued)";
      }
      DOM.queueTrack.appendChild(itemEl);
    });
  }

  // Panel 2: Current Node Being Processed
  DOM.currentStationBadge.textContent = step.currentStation || "None (Queue Empty)";
  DOM.currentNeighborBadge.textContent = step.examiningNeighbor || "None";

  // Panel 3: Visited Set
  DOM.visitedChipsContainer.innerHTML = "";
  DOM.visitedSizeBadge.textContent = `${step.visitedState.length} Stations`;

  if (step.visitedState.length === 0) {
    DOM.visitedChipsContainer.innerHTML = `<span class="empty-chips-text">No stations visited yet</span>`;
  } else {
    step.visitedState.forEach(station => {
      const chip = document.createElement("span");
      chip.className = "visited-chip";
      chip.textContent = station;
      DOM.visitedChipsContainer.appendChild(chip);
    });
  }

  // Panel 4: Parent Pointers Map Table
  DOM.parentTableBody.innerHTML = "";
  const parentEntries = Object.entries(step.parentMap);
  DOM.parentSizeBadge.textContent = `${parentEntries.length} Entries`;

  if (parentEntries.length === 0) {
    DOM.parentTableBody.innerHTML = `<tr><td colspan="2" class="empty-table-msg">No parent mappings recorded yet</td></tr>`;
  } else {
    parentEntries.forEach(([child, parent]) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${child}</strong></td>
        <td>${parent === null ? '<span style="color:#10b981;">null (Origin)</span>' : parent}</td>
      `;
      DOM.parentTableBody.appendChild(tr);
    });
  }

  // Update Button Disabled States
  DOM.vizFirstBtn.disabled = currentVizStep === 0;
  DOM.vizPrevBtn.disabled = currentVizStep === 0;
  DOM.vizNextBtn.disabled = currentVizStep === totalSteps - 1;
  DOM.vizLastBtn.disabled = currentVizStep === totalSteps - 1;
}

/**
 * Resets the visualizer panels when no route is loaded.
 */
function resetVisualizerPanels() {
  DOM.stepCounterText.textContent = "Step 0 of 0";
  DOM.vizProgressFill.style.width = "0%";
  DOM.narrativeTag.textContent = "READY";
  DOM.narrativeText.innerHTML = `Click <strong>"Find Shortest Route"</strong> above to load the execution steps of the BFS algorithm.`;

  DOM.queueTrack.innerHTML = `<div class="queue-empty-msg">Queue is empty</div>`;
  DOM.queueSizeBadge.textContent = "Size: 0";

  DOM.currentStationBadge.textContent = "None";
  DOM.currentNeighborBadge.textContent = "None";

  DOM.visitedChipsContainer.innerHTML = `<span class="empty-chips-text">No stations visited yet</span>`;
  DOM.visitedSizeBadge.textContent = "0 Stations";

  DOM.parentTableBody.innerHTML = `<tr><td colspan="2" class="empty-table-msg">No parent mappings recorded yet</td></tr>`;
  DOM.parentSizeBadge.textContent = "0 Entries";

  DOM.traceFullTableBody.innerHTML = "";
}

/**
 * Populates full trace table log.
 */
function populateTraceFullTable(steps) {
  DOM.traceFullTableBody.innerHTML = "";

  steps.forEach(step => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${step.stepNumber}</strong></td>
      <td><span class="line-badge" style="background:#f1f5f9; color:#1e293b;">${step.action}</span></td>
      <td>${step.currentStation || "-"}</td>
      <td>${step.examiningNeighbor || "-"}</td>
      <td><code>[${step.queueState.join(", ")}]</code></td>
      <td>${step.description}</td>
    `;
    DOM.traceFullTableBody.appendChild(tr);
  });
}

/**
 * Plays/Pauses automated step-through animation.
 */
function toggleVisualizerPlay() {
  if (!currentBfsResult || !currentBfsResult.steps || currentBfsResult.steps.length === 0) {
    showAlert("Please search for a route first to generate BFS steps for simulation.", "info");
    return;
  }

  if (isPlaying) {
    pauseVisualizer();
  } else {
    startVisualizerPlay();
  }
}

function startVisualizerPlay() {
  isPlaying = true;
  DOM.vizPlayBtn.textContent = "⏸ Pause Trace";

  // If already at the end, restart from step 0
  if (currentVizStep >= currentBfsResult.steps.length - 1) {
    currentVizStep = 0;
  }

  const speed = parseInt(DOM.vizSpeedSelect.value, 10) || 800;

  vizTimer = setInterval(() => {
    if (currentVizStep < currentBfsResult.steps.length - 1) {
      renderVisualizerStep(currentVizStep + 1);
    } else {
      pauseVisualizer();
    }
  }, speed);
}

function pauseVisualizer() {
  isPlaying = false;
  DOM.vizPlayBtn.textContent = "▶ Play Trace";
  if (vizTimer) {
    clearInterval(vizTimer);
    vizTimer = null;
  }
}

/* ==============================================================================
   PART 9: ADJACENCY LIST EXPLORER & PRESET HANDLERS
   ============================================================================== */

/**
 * Initializes the Adjacency List explorer UI.
 */
function initializeAdjacencyExplorer() {
  DOM.adjStationChips.innerHTML = "";
  const stations = bengaluruMetroGraph.getAllStations();

  stations.forEach(station => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "adj-chip";
    chip.textContent = station;
    chip.addEventListener("click", () => inspectAdjacencyFor(station));
    DOM.adjStationChips.appendChild(chip);
  });

  // Default selection: Majestic
  inspectAdjacencyFor("Majestic");
}

/**
 * Displays neighbors for a selected station in the Adjacency List explorer.
 */
function inspectAdjacencyFor(stationName) {
  // Update active chip styling
  const chips = DOM.adjStationChips.querySelectorAll(".adj-chip");
  chips.forEach(c => {
    if (c.textContent === stationName) c.classList.add("active");
    else c.classList.remove("active");
  });

  const meta = METRO_STATIONS[stationName];
  const neighbors = bengaluruMetroGraph.getNeighbors(stationName);

  DOM.adjSelectedTitle.innerHTML = `
    <strong>${stationName}</strong> (${meta.lineName}) &bull; Degree: ${neighbors.length}
  `;

  DOM.adjConnectionsList.innerHTML = "";
  neighbors.forEach(neighbor => {
    const neighborMeta = METRO_STATIONS[neighbor];
    const tag = document.createElement("span");
    tag.className = "neighbor-tag";
    tag.innerHTML = `&rarr; ${neighbor} <small style="color:#64748b;">(${neighborMeta.lineName})</small>`;
    DOM.adjConnectionsList.appendChild(tag);
  });
}

/**
 * Attaches click listeners to preset test scenarios.
 */
function initializePresets() {
  const buttons = DOM.presetButtons.querySelectorAll(".preset-btn");
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      const from = btn.getAttribute("data-from");
      const to = btn.getAttribute("data-to");

      DOM.sourceSelect.value = from;
      DOM.destSelect.value = to;
      updateDropdownMeta();
      executeRouteSearch();

      // Smooth scroll to results
      DOM.resultsCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
}

/**
 * Initializes FAQ / Viva accordion expand/collapse toggles.
 */
function initializeAccordion() {
  const headers = DOM.vivaAccordion.querySelectorAll(".accordion-header");
  headers.forEach(header => {
    header.addEventListener("click", () => {
      const item = header.parentElement;
      const isOpen = item.classList.contains("active");

      // Close all other accordion items
      DOM.vivaAccordion.querySelectorAll(".accordion-item").forEach(i => i.classList.remove("active"));

      // Toggle current item
      if (!isOpen) {
        item.classList.add("active");
      }
    });
  });
}

/* ==============================================================================
   PART 10: EVENT LISTENERS BINDING
   ============================================================================== */

function setupEventListeners() {
  // Form submission & inputs
  DOM.routeForm.addEventListener("submit", handleRouteSubmit);
  DOM.swapBtn.addEventListener("click", handleSwap);
  DOM.resetBtn.addEventListener("click", handleReset);
  DOM.sourceSelect.addEventListener("change", updateDropdownMeta);
  DOM.destSelect.addEventListener("change", updateDropdownMeta);

  // Jump to visualizer button
  DOM.jumpToVizBtn.addEventListener("click", () => {
    document.getElementById("visualizer-section").scrollIntoView({ behavior: "smooth" });
  });

  // Visualizer step controls
  DOM.vizFirstBtn.addEventListener("click", () => { pauseVisualizer(); renderVisualizerStep(0); });
  DOM.vizPrevBtn.addEventListener("click", () => { pauseVisualizer(); renderVisualizerStep(currentVizStep - 1); });
  DOM.vizNextBtn.addEventListener("click", () => { pauseVisualizer(); renderVisualizerStep(currentVizStep + 1); });
  DOM.vizLastBtn.addEventListener("click", () => {
    pauseVisualizer();
    if (currentBfsResult && currentBfsResult.steps) {
      renderVisualizerStep(currentBfsResult.steps.length - 1);
    }
  });
  DOM.vizPlayBtn.addEventListener("click", toggleVisualizerPlay);

  // Trace table toggle
  DOM.toggleTraceTableBtn.addEventListener("click", () => {
    DOM.traceTableWrapper.classList.toggle("hidden");
  });

  // Reset Map View
  DOM.resetMapZoomBtn.addEventListener("click", () => {
    if (currentBfsResult && currentBfsResult.path) {
      highlightMapRoute(currentBfsResult.path);
    } else {
      highlightMapRoute([]);
    }
  });
}

/* ==============================================================================
   PART 11: APPLICATION BOOTSTRAP
   ============================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Initialize Graph Data
  initializeMetroGraph();

  // 2. Populate Dropdowns
  populateDropdowns();

  // 3. Render Static SVG Network Map
  renderMetroSvgMap();

  // 4. Initialize Adjacency Explorer
  initializeAdjacencyExplorer();

  // 5. Initialize Viva Accordion & Presets
  initializePresets();
  initializeAccordion();

  // 6. Bind Event Listeners
  setupEventListeners();

  // 7. Run initial demo route (Whitefield to Silk Institute) so the user immediately sees a live result
  DOM.sourceSelect.value = "Whitefield";
  DOM.destSelect.value = "Silk Institute";
  updateDropdownMeta();
  executeRouteSearch();

  console.log("Metro Route Finder application successfully initialized!");
});
