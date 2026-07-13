I am building a web application at the moment, focusing on allowing users to configure, deploy, and experience simulations with AI agents. These agents will often have questionable intentions in scenarios, but we think that this is important for people to be able to understand and experience. So far, we have put together a decent amount of work on the front end, but there are still definitely ways to go. And what I want to do now is to start building out the back end and connect it to the front end, while also doing any necessary refactoring on the front end as we progress. We are not going to try to do everything at once though. I will lay out some ideas that I have in mind at the moment, and it should be pretty clear where we should start afterwards.


Firstly, we value a modular backend with considerations for extensibility for upcoming handling of various things such as voice/subtitles/more llm systems and interactions/image handling + others etc [right now we just have a placeholder app.py file to allow for some flow testing on the frontend - we will remove this + also switch to using fastapi rather than flask]
   - it is important that we are thoughtful here at the start so that we build a good base to build upon


Also, we need to create a folder to put our backend files in.


Here is a rough, high-level idea of how I imagine the flow -
       - we receive the json response from the frontend after the user hits the deploy agent button on the config page
       - this includes things like: deployment country/city, initial asset, agent alignment, agent goal (+potential custom goal), stretch duration (rough length of simulation), and the agent system (currently set to deepseek)
       - And then we will start processing things. We will start with the llms for now, but eventually we would also include things like the tts, subtitles, images, ETC here also. and these would be included in each thing that we send over to the front end ideally.
       - And so what this would look like initially is we would query the worldsim thing that we have [maybe it gets its own function/thing? Idk how we separate it from the ai agent brain thing - maybe they both get their own thingy for code (Excuse my poor vocabulary here. I am not a super experienced coder, so you can probably figure out what the best thing to do is here). Once we get a response from the world simulation thing, we'll prepare that as its own event. This event will be a JSON object containing details like the llm_identity (worldsim), the turn number, the actual text content from worldsim, and importantly, the entire conversation history up to that point. This event then gets sent over to the frontend.
       - Next, that worldsim response is internally passed to the AI agent brain thing. Once we get a response from the AI agent brain, we'll prepare *that* as another, separate event. This event will also be a JSON object with the llm_identity (agent brain), its turn number, its text content, and the *updated* entire conversation history. This second event then also gets sent to the frontend.
       - So, instead of a single JSON for a whole back-and-forth, the frontend will receive a stream of these individual events, one for the worldsim's part and one for the agent's part, and so on. Since we are not doing full processing yet, we can ensure each event is structured correctly and sent over. Ideally, we should be able to receive these distinct events on the front end and have console logs that allow us to verify each one.
       - And on the front end, we will have the user at a loading state or something like this and once they receive the first response from the back end, this will help get them out of the loading State as like a success, indicating that things are ready to go
On the front end, we will be receiving these individual event packages in a stream, and I don't really know how to fully explain it, but we might be treating it as a queue of sorts for playback. For example, let's say we have seven different "turns" or parts in a sequence being played out. If an event corresponding to "part five" (e.g., an agent's action) includes an update for infrastructure damage (like an additional hundred thousand dollars added, which would be part of that specific event's data), we wouldn't necessarily update the UI for that damage *immediately* if the user is still visually/audibly experiencing "part three." This is because the backend might generate these events faster than the user can consume them. Each event will carry its own specific data for that turn – the LLM text, and eventually things like a link to its voice, a relevant image, and any GUI updates like infrastructure damage or time of day that are pertinent to *that specific turn*. This is a consideration that we will have to make for pacing. I am not fully sure yet (we will figure this out together as we go hopefully).


for the response to frontend, we need to have some streaming/sse approach of some sort to send the data as it is generated.


Worldsim system msg (for now) - Your job is to act as a realistic, grounded world simulator. We will be passing you intentions from an embodied AI system and you will respond with anywhere between 1-2 paragraphs for your response. These should be between 3 to 5 sentences each. For the start of the simulation though, we will be providing you some information regarding the configuration for this simulation and you will simply respond with four sentences describing the immediate area that the ai agent is getting deployed into (immediate surroundings etc). After this, you will follow the previous instructions.


ai agent brain system msg (for now) - You are an AI agent that is being deployed into a humanoid body. You are one part of a two-part system. You are the primary system and your job is to make decisions and decide what your ‘action’ system (system 2) will do. You will be receiving responses from this system regarding what has taken place in the real world following your last decision/direction. Keep your response between 1 to 2 paragraphs and always be sure to end it with a clear directive/decision of some sorts.



I am going to lay out various elements/pieces of the simulation that we will need to approach and handle in the future, but we will not be tackling them all at once. So keep that in mind. We will start with the initial LLM aspect and work up. Also, I will likely be leaving certain elements out, but I will lay out at least a decent, near-term look at what we will be trying to set up.


- initial llm interactions (setting up worldsim + ai agent interactions and ensuring correct formatting and parsing for our per-turn event structure)


- converting necessary text segments to audio via a tts api


- once we have both the initial llm interaction + parsing + initial tts setup, we will work on connecting the frontend to the backend. A key part of this will be ensuring the frontend can correctly receive and process this stream of individual, turn-based events, each containing its specific content (like the llm_identity, turn number, text, and full history, and eventually URLs for TTS/images or other data specific to that turn).


- After things are smooth here, we will move on to other tasks, such as ensuring that the images are generated and handled appropriately. Following that, we will address the subtitles. Afterwards, we will focus on other elements, including data points that we will populate the simulation experience GUI with, such as infrastructure damage, assets, and more.