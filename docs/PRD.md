# Product Requirements Document (PRD): Onbeat + SteadyStep Baseline

## 1. Product Overview

Onbeat is an adaptive, multi-sport fitness application that uses an AI-powered DJ Agent and real-time biometric/GPS tracking to synchronize music with a user's exact training cadence. Unlike standard fitness trackers that passively record data, Onbeat actively drives user performance through auditory rhythm, dynamically adjusting tempo to match or guide the user's physical output.

As a baseline product layer, **SteadyStep** is a highly focused, audio-first running metronome designed to enforce strict pacing and cadence. Unlike passive metronomes that just tick at a static rate, SteadyStep actively monitors the runner's real-time step cadence and dynamically nudges the beat faster if the runner begins to lag, ensuring they maintain their target pace. It also includes a robust interval engine for structured workouts.

## 2. Problem & Solution

### 2.1 The Problem

Traditional workout playlists are static. A user's pace naturally fluctuates due to fatigue, terrain (hills/wind), or intended interval training. Listening to a 120 BPM song while trying to run at a 160 Steps-Per-Minute (SPM) cadence disrupts biomechanical rhythm and flow state.

Runners who train with static metronomes face a similar issue: once they drift off-beat, the metronome does not actively correct them. During interval sessions, users must also manually adjust tempos between work and recovery blocks.

### 2.2 The Solution

Onbeat acts as an intelligent pacemaker. By leveraging a robust backend that ingests real-time GPS speed and step data, Onbeat seamlessly generates playlists and time-stretches audio to perfectly lock into the user's stride, stroke, or pedal revolution.

SteadyStep introduces a **Pace Nudge Algorithm** and **Interval Builder** as a baseline feature set. It tracks real-time steps using phone or smartwatch accelerometers. If actual SPM drops below target, the metronome temporarily accelerates above target to psychologically and biomechanically pull the runner back to pace. For structured workouts, users can pre-program intensity blocks where nudge behavior is adjusted or paused.

## 3. Target Audience

- **Runners & Walkers**: Seeking to improve cadence to prevent injury or hit specific race paces.
- **Cyclists**: Training in specific RPM zones (Endurance, Climbing, Sprinting).
- **Swimmers & Rowers**: Maintaining consistent stroke rates for maximum efficiency.
- **General Fitness Enthusiasts**: Looking for highly curated, tempo-matched music for HIIT, Boxing, or weightlifting.
- **Competitive Runners & Track Athletes**: Needing exact cadence enforcement for race preparation.
- **Marathon/Distance Runners**: Fighting late-race fatigue where cadence naturally drops.
- **Interval Trainers**: Users doing Fartlek, HIIT, or run/walk routines requiring automatic tempo shifts.
- **Minimalists**: Users listening to podcasts/audiobooks who need subtle background click guidance rather than AI DJ functionality.

## 4. Core Features (Baseline + MVP + Phase 2)

### 4.1 SteadyStep Baseline: Pace Nudge Engine (Adaptive Cadence)

- **Real-Time Step Tracking**: Ingest pedometer data to calculate a rolling 5-second average SPM.
- **Lag Detection & Correction**:
  - Condition: Target SPM is 165 and actual SPM drops to 158.
  - Action: Metronome shifts to 168 SPM (Target + 3) to create auditory urgency.
  - Resolution: Once the runner returns to 165 SPM, metronome settles back to target.
- **Threshold Controls**: User-configurable sensitivity and max nudge cap (e.g., trigger only if 5 SPM below target; cap nudges at +5 SPM).

### 4.2 SteadyStep Baseline: Interval & Workout Builder

- **Preset Workouts**: Build custom time- or distance-based intervals.
- **Example Flow**: 5 min @ 160 SPM (Warmup) -> 10 min @ 175 SPM (Push) -> 2 min @ 120 SPM (Recovery).
- **Adaptive Pausing**: During recovery/low-intensity intervals, Pace Nudge is disabled to allow natural recovery.

### 4.3 SteadyStep Baseline: Audio & UI Design

- **High-Visibility UI**: Large, high-contrast cadence numbers with quick tempo adjustment gestures.
- **Audio Ducking**: Metronome clicks must layer over Spotify, Apple Music, or Podcasts using OS-level ducking or high-frequency tones.
- **Customizable Cues**: Woodblock, digital beep, cowbell, or haptic vibration (smartwatch).

### 4.4 Onbeat MVP: Multi-Sport Metronome Engine (Frontend)

- **Supported Modes**: Running, Walking, Cycling, Swimming, Rowing, HIIT, Boxing.
- **Visual & Audio Feedback**: High-contrast pulsing UI, customizable metronome ticks (overlays on music), and target zone indicators.
- **Pacing Calculator**: Real-time conversion of BPM to sport-specific metrics (e.g., BPM × Stride Length = Min/Mile Pace).

### 4.5 Onbeat MVP: AI Music Agent (Playlist Generation)

- **Spotify Integration**: Connects via Spotify OAuth to access user libraries and recommendation algorithms.
- **Contextual Curation**: Users select a genre (EDM, Rock, Hip-Hop, etc.) and target BPM. The agent curates a localized playlist of tracks that natively fit the tempo (or double-time/half-time equivalents).

### 4.6 Onbeat MVP: Dynamic Biometric & GPS Engine (The "Active Pacer" Backend)

- **Real-time Telemetry Ingestion**: The app continuously sends GPS coordinates (for speed/distance) and accelerometer/pedometer data (for exact step cadence) to the backend via WebSockets.
- **Two Core Adaptive Modes**:
  - **Match Mode (Reactive)**: Backend calculates rolling cadence/speed over the last 5 seconds and time-stretches the current track to match the user.
  - **Pacer Mode (Proactive)**: If user drops below target pace, backend can crossfade to higher-energy tracks or increase BPM by 2-3%.
- **Terrain Compensation Algorithm**: Cross-reference GPS location with elevation APIs to avoid over-pushing users on hills.

## 5. Technical Architecture

### 5.1 Frontend (Mobile App)

- **Framework**: React Native or Flutter (iOS/Android cross-platform).
- **Permissions**: Robust handling for background location, motion sensors, and audio playback.
- **Audio Engine**: Superpowered SDK or AudioKit for real-time artifact-free time-stretching.

### 5.2 Backend (Data Processing & Agent Logic)

- **Infrastructure**: Node.js or Go microservices for low-latency WebSocket processing.
- **Data Smoothing**: Kalman filters, exponential moving averages, or rolling windows for noisy GPS/accelerometer streams.
- **Nudge Ramp-Up**: Tempo increases should glide over 3-5 seconds (not abrupt jumps) to preserve stability.
- **AI Agent Service**: Python service (LangChain or standard LLM routing) for semantic track selection and pacing strategy.

### 5.3 Device Sensors & Integrations

- **Sensors (Core)**: Apple CoreMotion/HealthKit and Google Fit/Android SensorManager.
- **GPS (Optional for SteadyStep, core for Onbeat)**: Pace/speed/stride estimation and route context.
- **Music API**: Spotify Web API (Apple Music as a V2 candidate).
- **Elevation APIs**: Mapbox or Google Maps Elevation API.

## 6. User Experience & Flow

1. **SteadyStep Setup**: User opens app, selects "Interval Run," and chooses click/haptic style.
2. **Programming**: User sets Block A (4 min @ 170 SPM) and Block B (1 min @ 130 SPM), repeat x5.
3. **Execution**: App plays steady metronome over user music/podcasts.
4. **Fatigue Intervention**: If user drops cadence (e.g., 170 -> 160), Pace Nudge shifts beat (e.g., 173) and may play subtle cue: "Pick it up."
5. **Recovery Handling**: During recovery interval, adaptive nudging is disabled and tempo drops smoothly.
6. **Onbeat Workout Mode**: User can instead select sport mode + target pace + genre for AI DJ-driven adaptive soundtrack.
7. **Post-Workout**: User sees overlays of cadence, speed, and metronome/music BPM to visualize pacing guidance.

## 7. Key Performance Indicators (KPIs)

- **Cadence Adherence**: Average deviation from target SPM during active (non-recovery) intervals.
- **Nudge Success Rate**: Percentage of Pace Nudges where user returns to target within 30 seconds.
- **Pace Adherence Score (Onbeat)**: Percentage of session where cadence is within +/- 3 SPM of target.
- **Session Retention**: Average workouts per user per week.
- **Spotify Auth Rate**: Percentage of users successfully connecting premium music accounts.
- **Latency Metrics**: Telemetry-to-tempo-adjustment latency target < 500ms.
- **App Background Time**: Percentage of sessions completed in background using audio/haptic cues alone.

## 8. Future Milestones (V2 & Beyond)

- **Smartwatch Autonomy**: Standalone Apple Watch/Garmin/WearOS operation without phone dependency.
- **Voice Coaching**: TTS prompts for interval transitions and motivation.
- **Social Group Pacing**: Shared BPM synchronization across remote group workouts.
- **Heart-Rate Integration**: Load-aware pacing to keep users in intended HR zones.
