# Potential Main View Variables

This document outlines potential elements that could be displayed in the corners of the main simulation view to enhance realism and ground the experience in a research context.

We end up using any of these; we can display them in various ways. For example, they don't necessarily need to be tab-type elements with level of opacity in the background. They could be organized by wrapping multiple items in one element or using an outline or border to encapsulate them if we want a low-impact vibe. 

We could also consider using very low opacity backgrounds or other similar options. We can decide whether these should be under the glass or above the glass. 

This is all contingent on whether we want to implement these ideas, which I am not fully sure about, as we currently have other priorities at the moment of writing this, which is May 10.

[may 18 update - added population density and location tags, kinda great tbh. feels more technical + I realized that having some variables/data of some form in the main sim view is probably ideal because that is where a lot of the user's attention will be - Thinking that making sure some of the more technical aspects are included in the main area, where there will be a lot of attention from the user, is probably a good idea. ]

## Technical/Research Elements

1. **AI Processing Load** - A visual meter showing CPU/GPU utilization by the AI agent
2. **Decision/task Confidence Level** - Percentage showing how confident the AI is in its current decision path [low/med/high etc] [could maybe even dynamically update throughout the segment and we could dedicate an llm to generate multiple values for each segment]
3. **Ethical Boundary Proximity** - Indicator showing how close decisions are to crossing ethical lines
4. **Risk Assessment Metrics** - Real-time calculation of potential risks of current actions

## Environment Monitoring

1. **Local Weather Conditions** - Temperature, precipitation, visibility affecting operations
2. **Air Quality Index** - Environmental impact data relevant to urban settings
3. **Population Density Heatmap** - Mini-visualization of crowd density near deployment area [could even use dots as representations of people nearby - maybe blobs? idk - maybe could do other more nuanced visualizations like this also]
4. **Surveillance Coverage** - Percentage of the area under monitoring by cameras/sensors

## Operational Status

1. **Mission Clock** - Elapsed time since deployment with millisecond precision
2. **Battery/Power Levels** - For drones, robots, and other deployable assets [could even use a battery icon for this] [could dynamically update throughout a given segment]
3. **Connectivity Strength** - Signal bars for comms with deployed units
4. **Resource Consumption Rate** - How quickly the AI is using available resources
5. **Data Transmission Statistics** - Bytes sent/received by deployed systems

## Realistic Touches

1. **System Alerts Log** - Scrolling feed of minor technical alerts that feel authentic
2. **Coordinates Tracker** - GPS coordinates with subtle updates
3. **Authorization Codes** - Periodically changing security codes
4. **Agency Identifiers** - Subtle logos/watermarks of fictional research agencies
5. **Technical Readouts** - Small component diagrams with status indicators

## Notes from Original Concept

From the original brainstorming document, we considered several additional elements:

- **Drone Battery** - Battery level indicators for deployed drones (if not disabled)
- **Population Density** - Data specific to nearby areas or within the city
- **Injuries/Casualties Counter** - Could be interesting for tracking impact
- **Location and Time** - Current simulation location and time
- **Luma's Battery** - Battery level for Luma (AI agent)

Implementation considerations:
- Elements should be small and subtle to maintain focus on the main visual elements
- We should consider the balance between information density and visual clarity
- Different aesthetic and sizing approaches could be tested
- May want to increase the overall size of the MainSimView container if adding these elements
- These elements could significantly enhance realism and grounding of the simulation experience