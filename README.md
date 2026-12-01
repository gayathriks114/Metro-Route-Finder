# 🚆 Metro Route Finder – Fewest Stops
### College Mini-Project: Data Structures and Applications
**Topic:** Real-World Application of Graph Theory, Breadth-First Search (BFS), and Custom FIFO Queue  
**Dataset:** Simplified Bengaluru Namma Metro Demonstration Network (Purple Line, Green Line & Majestic Interchange)

---

## 📌 1. Project Overview & Objective

In urban rapid transit systems like the metro, passengers frequently need to find the **route with the fewest number of station stops** to minimize transit delays and unnecessary train boardings.

This web application models a metro network as an **Unweighted Graph** and applies the **Breadth-First Search (BFS)** algorithm to compute the optimal route between any two stations dynamically.

### Key Objectives
- **Demonstrate Data Structures in Action:** Show how abstract computer science data structures (Graphs and Queues) solve practical real-world problems.
- **Pure Native Implementation:** Written in 100% vanilla JavaScript, HTML5, and CSS3 without external frameworks or third-party graph packages.
- **Dynamic Calculation:** The algorithm dynamically explores connections and constructs paths at runtime (no hardcoded route tables).
- **Interactive Visualizer:** Provides step-by-step visibility into the **Queue**, **Visited Set**, **Parent Map**, and **Current Vertex** exploration.

---

## 🛠️ 2. Technologies Used

| Technology | Purpose |
| :--- | :--- |
| **HTML5** | Semantic structure, accessible form controls, embedded SVG for metro topology |
| **CSS3** | Modern Metro-themed styling (Namma Metro green, navy blue, crisp white), responsive flexbox and grid layouts, glowing path animations |
| **Vanilla JavaScript (ES6+)** | Custom Queue class, MetroGraph adjacency list, BFS traversal engine, path reconstruction, and DOM controller |

> **Note:** Strictly no frameworks (React, Angular, Vue) or third-party graph libraries (D3, Cytoscape, Vis.js) are used. Everything is built from ground-up fundamentals for academic assessment.

---

## 🏗️ 3. Data Structures & Algorithm Design

### 3.1 Graph Representation ($G = (V, E)$)
- **Vertices ($V$):** 16 Metro Stations.
- **Edges ($E$):** 15 Bidirectional Tracks connecting adjacent stations.
- **Adjacency List:** An internal `Map` where each station key maps to an array of neighboring stations.

```javascript
// Internal Adjacency List Structure:
{
  "Majestic": ["Cubbon Park", "Vijayanagar", "Yeshwanthpur", "Lalbagh"],
  "Cubbon Park": ["MG Road", "Majestic"],
  "MG Road": ["Indiranagar", "Cubbon Park"],
  ...
}
```

### 3.2 Custom FIFO Queue
A Queue is a linear data structure following the **First-In, First-Out (FIFO)** discipline. In `script.js`, it is implemented manually:
- `enqueue(element)`: Appends an element to the rear of the queue (`items.push()`).
- `dequeue()`: Removes and returns the element from the front (`items.shift()`).
- `isEmpty()`: Checks if the queue is empty.
- `peek()`: Inspects the front element without removal.
- `toArray()`: Returns a snapshot of items for the visualization panel.

### 3.3 Breadth-First Search (BFS) Algorithm
#### Why BFS Guarantees the Fewest Stops:
In an **unweighted graph** (where each station hop costs exactly 1 unit), BFS traverses nodes layer by layer:
- **Distance 0:** The source station.
- **Distance 1:** Immediate neighboring stations.
- **Distance 2:** Stations reachable via 2 hops.
- ...
- **Distance $k$:** Stations reachable via $k$ hops.

Because BFS explores all stations at distance $k$ before any station at distance $k + 1$, the first time the destination station is discovered, it is mathematically guaranteed to be via the path with the **minimum number of edges (fewest stops)**.

#### BFS Execution Steps:
1. Initialize the custom `Queue`, an empty `Visited` set, and an empty `Parent` map.
2. Enqueue the origin station, mark it in `Visited`, and set `Parent[origin] = null`.
3. Loop while `Queue` is not empty:
   - Dequeue `current` station from the front.
   - If `current == destination`, stop search!
   - For each `neighbor` in `AdjacencyList[current]`:
     - If `neighbor` is not in `Visited`:
       - Add `neighbor` to `Visited`.
       - Record `Parent[neighbor] = current`.
       - Enqueue `neighbor`.
4. Reconstruct the shortest path by following the `Parent` map pointers from destination back to origin, then reverse the result.

---

## ⏱️ 4. Time & Space Complexity

### Time Complexity: $\mathcal{O}(V + E)$
- **Vertices ($\mathcal{O}(V)$):** Every station is enqueued and dequeued at most once due to the `Visited` set check.
- **Edges ($\mathcal{O}(E)$):** Every connection between adjacent stations is inspected twice (once from each endpoint).
- **Total Time:** Strictly linear with respect to the network size: $\mathcal{O}(V + E)$.
- With $V = 16$ and $E = 15$, BFS executes in $< 1 \text{ ms}$.

### Space Complexity: $\mathcal{O}(V)$
- **Queue:** At most $\mathcal{O}(V)$ stations held simultaneously in memory.
- **Visited Set:** At most $V$ station strings.
- **Parent Map:** Exactly $V$ key-value pairs for path backtracking.
- **Total Auxiliary Space:** $\mathcal{O}(V)$.

---

## 🗺️ 5. Metro Network Dataset (Bengaluru Metro Sample)

This project models a simplified demonstration network based on Bengaluru's **Namma Metro**:

```
                       [Peenya] (Green Line)
                          |
                   [Yeshwanthpur]
                          |
[Vijayanagar] ------ [MAJESTIC INTERCHANGE] ------ [Cubbon Park] --- [MG Road] --- [Indiranagar] --- [Baiyappanahalli] --- [KR Puram] --- [Kadugodi] --- [Hopefarm] --- [Whitefield]
                          |                             (Purple Line)
                      [Lalbagh]
                          |
                     [Jayanagar]
                          |
                      [RV Road]
                          |
                   [Silk Institute] (Green Line)
```

- **Purple Line (9 segments):** Whitefield $\leftrightarrow$ Hopefarm $\leftrightarrow$ Kadugodi $\leftrightarrow$ KR Puram $\leftrightarrow$ Baiyappanahalli $\leftrightarrow$ Indiranagar $\leftrightarrow$ MG Road $\leftrightarrow$ Cubbon Park $\leftrightarrow$ Majestic $\leftrightarrow$ Vijayanagar.
- **Green Line (6 segments):** Peenya $\leftrightarrow$ Yeshwanthpur $\leftrightarrow$ Majestic $\leftrightarrow$ Lalbagh $\leftrightarrow$ Jayanagar $\leftrightarrow$ RV Road $\leftrightarrow$ Silk Institute.
- **Interchange Node:** **Majestic** connects both lines, enabling cross-city transfers.

---

## 📂 6. Project Folder Structure

```
metro-route-finder/
│
├── index.html       # Clean HTML5 structure, navigation, SVG canvas, forms, and viva cards
├── style.css        # Responsive CSS3 styling, custom metro color palette, glowing route highlights
├── script.js        # Custom Queue, MetroGraph class, BFS algorithm, DOM controller, visualizer
└── README.md        # Complete academic documentation and viva preparation guide
```

---

## 🚀 7. How to Run Locally

You do not need any backend server, npm installation, or build tools!

### Option A: Direct Browser Launch (Easiest)
1. Navigate to the project directory:
   ```
   C:\Users\DELL\.gemini\antigravity\scratch\metro-route-finder\
   ```
2. Double-click on `index.html` to open it in Google Chrome, Microsoft Edge, or Mozilla Firefox.

### Option B: Using VS Code Live Server
1. Open the `metro-route-finder` folder in Visual Studio Code.
2. Right-click on `index.html`.
3. Select **"Open with Live Server"**.

### Option C: Using Python Simple HTTP Server
If you prefer running a local HTTP server:
```bash
# In PowerShell or Terminal inside the folder:
python -m http.server 8000
```
Then visit `http://localhost:8000` in your web browser.

---

## 🧪 8. Sample Test Cases & Verification

Use the **⚡ Quick Test Scenarios** buttons at the top of the webpage to instantly test and verify the algorithm:

| Test Case | Origin Station | Destination Station | Expected Stops | Expected Path & Behavior |
| :---: | :--- | :--- | :---: | :--- |
| **1** | Whitefield | Silk Institute | **12 stops** | Whitefield $\rightarrow \dots \rightarrow$ Majestic (Interchange) $\rightarrow \dots \rightarrow$ Silk Institute (13 stations). |
| **2** | Indiranagar | MG Road | **1 stop** | Indiranagar $\rightarrow$ MG Road (Direct single hop). |
| **3** | Peenya | Vijayanagar | **3 stops** | Peenya $\rightarrow$ Yeshwanthpur $\rightarrow$ Majestic $\rightarrow$ Vijayanagar. |
| **4** | Lalbagh | RV Road | **2 stops** | Lalbagh $\rightarrow$ Jayanagar $\rightarrow$ RV Road (Direct Green Line). |
| **5** | Majestic | Majestic | **0 stops** | **Special Case:** "You are already at your destination". |

---

## 🎓 9. College Viva & Oral Exam Q&A Guide

### Q1. Why use Breadth-First Search (BFS) instead of Depth-First Search (DFS)?
> **Answer:** BFS searches level-by-level (all 1-stop neighbors first, then 2-stop neighbors, etc.). As soon as it encounters the target station, that path is guaranteed to have the minimum number of edges (fewest stops). DFS plunges deep along one path and might find a route that loops through 12 stations when a 2-station direct route exists.

### Q2. When would Dijkstra's algorithm be needed instead of BFS?
> **Answer:** BFS works exclusively for **unweighted graphs** (where every hop has equal cost). If edges had varying weights such as track length in kilometers, speed limits, or exact minutes between stations, Dijkstra's algorithm would be required to find the shortest distance or minimum time.

### Q3. How does the Parent Map allow route reconstruction?
> **Answer:** Whenever an unvisited neighbor $V$ is enqueued from current station $U$, we store `parent[V] = U`. Once destination $D$ is reached, we backtrack:
> $D \rightarrow parent[D] \rightarrow parent[parent[D]] \dots \rightarrow source$.
> Reversing this chain gives the exact sequence of stations from origin to destination.

### Q4. What happens if the metro graph has cycles?
> **Answer:** In undirected graphs, edges are bidirectional ($A \leftrightarrow B$), creating immediate 2-cycles. Our `visited` Set prevents infinite loops by ensuring stations are never added to the queue more than once.

---

## 📜 10. License & Academic Attribution
Created as an academic mini-project for the **Data Structures and Applications** curriculum.  
Feel free to submit, present, and showcase on GitHub!
