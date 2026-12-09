# CV

## About me

Main OS for development and daily use: Linux

## Automotive HMI Development

- HMI Development for Automotive (Notification App)

  - C++17 project, Bazel based build system, git  
  - Architect responsible for Automotive ASPICE SWE.3 SWE.4 SWE.5  
  - Architecture based on Clean Architecture Principles.  
  - Software Detail Design Documentation (SWE.3). Using plantuml for diagrams.  
  - Micro OpenGL ES framework development for Notification App running on HMI Display  
    - Shaders for basic geometry drawing (Rounded rectangles, ...)  
    - PNG Images with transparency  
    - Text Engine with rich text support (multi-font)  
    - Thread-safe Animation framework with support for concurrent animations.  
    - Widget system with concurrent thread-safe updates.  
  - Audio Player using ALSA (or asound on QNX) as backend.  
  - Data gathered over ROS2 topic subscriptions (using APEX Grace framework)  
  - Application development and testing using services mocks on Linux Ubuntu  
  - Google Tests used for Unit Test (SWE.4)  
  - Mock TUI application to control service data update sent over ROS2 topics for integration testing  
  - Robot test framework used to write integration tests (SWE.5)  
  - Hardware running app on QNX v7  
- Client and Server HTTP / Websocket framework for VW ViWi Protocol (REST API)

  - C++11 project, CMake based build system, git  
  - Boost.asio  
  - Valgrind for memory and concurrency analysis  
  - Network tracing and analysis using:  
    - Wireshark  
    - Scapy (Python library)

## Personal Productivity Tool Suite (Hobby)

- Python/Flask backend \+ Alpine.js/TailwindCSS frontend  
- SQLAlchemy database.  
- Containerization with Docker compose. Podman compose on production.  
- Micro Services arquitecture with shared database models and resources.  
- Services:  
  - Auth  
  - Agenda / Focus  
  - Books  
  - Habits tracker  
  - Lexik (vocabulary trainer)  
  - Links (read it later service)  
  - Shoplist  
  - Tasks (includes calendar)  
- Recently started re-write of entire project using:  
  - Go backend (same SQLAlchemy database)  
  - SvelteKit frontend  
  - Containerization with Docker compose.

## Robotics (Hobby)

- Mower Robot (Hobby project)  
  - C++ real time control system on RIOT-OS  
  - C rewrite of real time control system on RIOT-OS  
  - C++17 application on Jetson Nano inside the robot  
    - TCP/IP control protocol and Serial connection to Control board  
  - Rust TUI application on Jetson Nano inside the robot  
    - CLI to communicate with Control board over Serial connection

### 100BASE-T1 Interoperability Test System Implementation

- 100BASE-T1 \- Upper Tester development for Interoperability Test System of PHYs from different vendors

  - C++98 project running on eCOS OS, CMake build system  
  - Nodes connected over CAN network  
  - Driver implementation for various 100BASE-T1 PHY vendors  
- Test Coordinator implementation

  - Python, Kivy GUI  
  - Connected to CAN network of tester nodes  
- System for analysis of results from Interoperability Test System

  - Python  
  - Log Analyzer (Python, SQLAlchemy)

## Wireless Sensor Networks

- SIPIA Network

  - WSN Research Group at University (UTN).  
  - Collaboration with agriculture research institute from another regional university (UNC).  
  - Implemented in C a multi-hop energy-efficient (OSI layer 3\) framework over ATMEL basic stack (up to OSI layer 2\)  
  - Implemented synchronization algorithm to enable efficient sleep-wakeup scheduling over multi-hop network.  
- Energy efficient indoor localization algorithms research for Wireless Sensor Network (WSN) 802.15.4

  - Studienarbeit TU Dresden.  
  - Implemented in C a multi-hop energy-efficient (OSI layer 3\) framework over ATMEL basic stack (up to OSI layer 2\)  
  - App for research of node's localization algorithms

## Metheorological stations

- Metheorological station development

  - Microchip Pic16 Assembly language project  
  - Communication of analog sensors data through RS485 to central board  
  - Communication from central board to backend API over GPRS/GSM telit modem using RS232  
  - Improvements made on older hardware to reduce power consumption  
- Web application to display metheorological data

  - Python and Javascript  
  - Backend on Web2Py \+ cron scripts fetching metheorological data from government network  
  - Local cache on SQLAchemy  
  - Frontend with D3.js to display long timeseries of data