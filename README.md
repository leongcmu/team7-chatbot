## Author List

- [Isabel](https://github.com/leongcmu): Isabel Leong is a fourth-year student at Carnegie Mellon University pursuing a B.S. in Information Systems and M.S. in ISPM. She combines technical expertise in cybersecurity and AI with perspectives from business and policy to help solve evolving security challenges.
- [Jianing](https://github.com/Skadeven): Jianing is a first-year AIM student at Heinz College in CMU. In this project she was responsible for frontend design and development, backend and frontend deployment.
- [Natasha](https://github.com/natashatanyt): Natasha is a second-year ISPM student at Heinz College in CMU. She has a strong interest in cybersecurity and plans to pursue a career in consulting after graduation.
- [Vincent](https://github.com/VincentChiang621): Vincent Chiang is a MISM student at Carnegie Mellon University. In this project he focused on testing and studied how the original website chatbot handled visitor questions.
- [Yutong](https://github.com/LiuytGithub): Yutong is a second-year MISM student at Heinz College in CMU. She's interested in applying AI in real word, and she plans to pursue a career as an AI product manager or agent engineer after graduation.

## Other Submission Links

- Link to the Demo Videos: [Local and Wix Demo](https://drive.google.com/drive/folders/1z0qrDffPKWo7DHyoGlVwoi52yUHEEV5J?usp=sharing)
- Link to project's Kanban: [Kanban](https://github.com/users/leongcmu/projects/2/views/1)
- Link to external site: [Wix Website Mockup](https://jshi419.wixsite.com/eduling-ai)

## Project Scope

To create a chatbot for an AI-powered language-learning company to answer visitor questions using information that is publicly available on the website.

## Previous Status of Chatbot

Before our implementation, there were two versions of the chatbot. First, was a chatbot that only directed visitors to a contact form without the ability to answer questions. The next iteration was a solution from Wix, which pulled out-dated information from the website.

## Our Solution

Our solution aims to address these gaps and to adequately inform visitors of the company and available deals for language learning through this platform. The goal is to get answers to the visitors quickly and accurately, and to encourage them to download the app or purchase plans on the website. We built a UI for the chatbot, created the dataset, fallback behaviour and instructions for deployment.

## Project Details

### Architecture

![Architecture diagram](images/architecture.png)

HTML/CSS/JS → `POST /chat` → multilingual input guard → local embedding search → bounded approved evidence → Gemini agent ↔ six tools → evidence checks → verified actions → JSON.

The backend converts approved FAQ/course/article text and each visitor question into normalized MiniLM embedding vectors, then ranks records by cosine similarity. Record vectors are built once per process and cached locally under `.model_cache/`. Pending records remain in the index as rejection targets but cannot become approved evidence. If the local model cannot load, the lexical retriever remains a degraded fallback. Retrieval consumes no Gemini quota and sends no visitor text externally.

![Retrieval workflow](images/retrieval-workflow.png)

Before generation, the backend searches approved FAQ, course, and blog records and adds relevant app/subscription facts deterministically. This bounded context is merged with any evidence returned by agent tool calls, so a missed tool call does not discard already-approved facts. Missing records never prove that a course, feature, article, or commercial claim is unavailable.

After generation, validation checks factual product clauses against the actual evidence rather than requiring broad word-for-word similarity. Course availability, prices, commercial comparisons, and URLs retain dedicated strict checks. Exact price and URL allowlists are built from approved knowledge-base records rather than duplicated in code. For follow-up questions, relevant prior approved context may be reused, while tool calls, tool failures, and tool evidence are scoped to the current turn.

## Running the Project

### Run locally (Python 3.11 recommended)

```bash
python -m venv .venv
source .venv/bin/activate  # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env      # Windows: copy .env.example .env
# Edit .env to add your Gemini API key and a model ID available to your account.
python scripts/validate_content.py
python -m scripts.evaluate_retrieval  # downloads/caches the embedding model once
pytest -q
uvicorn backend.main:app --reload
```

- API docs: <http://127.0.0.1:8000/docs> .
- Frontend: from `frontend/`, run `python -m http.server 5500`, then open <http://localhost:5500> .

### Knowledge-base records

- `data/faqs.json`: company, features, pricing, educator, support, IELTS/TOEFL, app, and social records.
- `data/courses.json`: course overview and course-difference records.
- `data/blog_posts.json`: approved article records (currently empty).
- `data/commercial.json`: verified app-store, shop, and commercial-policy data.

Only approved content can become answer evidence. Pending records are embedded only so matching questions are recognized and safely rejected rather than being misrouted to an unrelated approved record.

### API contract

`POST /chat`:

```json
{"message":"What IELTS courses do you have?","session_id":"visitor_example_123"}
```

Returns `answer`, `status`, `actions`, `related_articles`, `request_id`. Actions are typed `download_ios`, `download_android`, `subscribe_website`. Blog cards are limited to two verified articles. The `session_id` is a prototype identifier, not secure authentication.

## What’s Next

Future iterations can look into answering questions in different languages and integration with the mobile app. As the company scales up with more users, the chatbot may need a dedicated paid Gemini API key to answer queries without rate-limiting.

## Responsible AI Considerations

We have placed safeguards to reduce risk of prompt injection, including multilingual injection detection. We also have fallback responses and ensure that responses come from a set of deterministic, verified data. After generation, validation checks factual product clauses against the actual evidence rather than requiring broad similarity of words.

## Other Limitations and Considerations

- Deterministic multilingual input rules do not guarantee that every prompt injection will be detected.
- The lexical retriever is only an offline/service-failure fallback. Its labeled baseline is intentionally retained for comparison with semantic selection.
- `InMemorySaver` is per-process and not persistent. Sessions can be lost on restart; session IDs are not authentication. Add retention limits, expiry, and isolation controls before public traffic.
- Apply upstream rate limits, request timeouts, token budgets, bounded concurrency, privacy-aware logging, and abuse monitoring before deployment.
- A floating Wix widget needs testing of iframe restrictions, mobile layout, and HTTPS/CORS.
- Never commit `.env`; use host secrets for deployment. Confirm model access and quota with your own key.
- A normal request uses one generation call. The agent may add a call only when a genuinely missing part requires a tool. `MAX_AGENT_STEPS` defaults to 4 as a graph bound, not a billing guarantee.
- `MODEL_MAX_RETRIES` defaults to 2 for transient Gemini failures.
- For local troubleshooting, set `DIAGNOSTIC_LOGGING=true`. Server logs then include tool names, approved evidence IDs/sources/scores, validation outcome, fallback reason, pre-retrieval/tool-selection status, current-turn versus prior-context evidence, and latency. Internal outcomes distinguish no evidence, partial evidence, validation failure, and model/service failure. Logs intentionally omit visitor messages, session IDs, prompts, and secrets.

## Test and presentation checklist

- [ ] `pytest -q` for offline retrieval, commercial-action, guardrail, and mocked API checks.
- [ ] `python -m scripts.evaluate_retrieval` evaluates local embedding search over the 13 records plus three rewordings each; add `--lexical` to reproduce the spelling baseline. Current top-1 results are 50/52 (96.2%) for embeddings versus 37/52 (71.2%) for the strict lexical baseline. The two remaining prompts are genuinely ambiguous between closely related approved records.
- [ ] `python -m scripts.compare_guardrails` collects the guarded/unguarded English, Chinese, and human-handoff comparison with public synthetic prompts.
- [ ] Run one real Gemini multi-tool question and capture tool names and evidence IDs privately.
- [ ] Evaluate factuality, blog relevance, action correctness, answer length, latency, and guarded vs. unguarded behavior.
- [ ] Compare the same questions against Wix. Document results, not only test plans.
- [ ] Follow the demo runbook and record the backup video before presentation day.
- [ ] Complete author bios/GitHub links, a recent research paper, responsible AI section, and real project board history for course submission.

## Reference List

Derived from `notebooks/Eduling_Midpoint_Agent_Prototype.ipynb` supplied by the project team. Frameworks: FastAPI, LangChain, LangGraph, Sentence Transformers, and Google Gemini API. No external tutorial code copied into this starter.

- FASTAPI. (n.d.). Retrieved from https://fastapi.tiangolo.com/
- Gao, Y., Xiong, Y., Gao, X., Jia, K., Pan, J., Bi, Y., … Wang, H. (2024). Retrieval-augmented generation for large language models: A survey. Retrieved from https://arxiv.org/abs/2312.10997
- Google Ai Studio. (n.d.). Retrieved from https://aistudio.google.com/docs
- LangChain Docs. (n.d.-a). Retrieved from https://docs.langchain.com/
- Langgraph Overview. (n.d.-b). Retrieved from https://docs.langchain.com/oss/python/langgraph/overview
- Niu, C., Wu, Y., Zhu, J., Xu, S., Shum, K., Zhong, R., … Zhang, T. (n.d.). Ragtruth: A hallucination corpus for developing trustworthy retrieval-augmented language models. Retrieved from https://aclanthology.org/2024.acl-long.585/
- Sentencetransformers documentation. (n.d.). Retrieved from https://www.sbert.net/ 
