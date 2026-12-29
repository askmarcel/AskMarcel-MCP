# ChatGPT connector

AskMarcel is not affiliated with OpenAI. ChatGPT uses a form, there is no JSON file to paste. Menu names can change between versions.

1. Turn on developer mode in the ChatGPT connector settings.
2. Create a connector for a remote MCP server.
3. Server URL: `https://mcp.askmarcel.app`
4. Authentication: OAuth. The server publishes its metadata, so ChatGPT opens the AskMarcel sign-in page.
5. Enable the connector in a conversation.

Check that it works by asking: "Which AskMarcel tools do you have?" You should see at least `resolve_equipment`, `lookup_fault` and `get_source`. The four Beta session tools can also appear.

Then try a real case with the reference from the rating plate: "Panasonic WH-WDG09LE5, code H64. What does the manual say?"

Full guide, including notes for AI agencies: https://askmarcel.app/en/api/docs/integrations/chatgpt
