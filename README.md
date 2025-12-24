# Event Analytics – Take Home Assignment

## Overview
This repository contains my solution to the Event Analytics assessment by amo.

The solution is divided into two parts:
1. Deduplication of events based on `(userId, eventType)` within a 300-second window.
2. Query with optional campaign filtering.

## Approach

### Deduplication
- I used a Map to track the last seen timestamp per `(userId, eventType)`
- Only the events in any 300-second window is counted
- Deduplication is global i.e. we use it in part two of campaign filtering as well. 

### Campaign Filter
- It iterates over deduplicated events from step 1.
- Applies time window of the event with query time windows.
- Applies optional campaign filter.
- Counts events by its type.

## Loom Walkthrough

I recorded a short Loom video walking through explaining my thought process and approach. 

https://www.loom.com/share/201067b034854d2f813fd927ceaeb94a

