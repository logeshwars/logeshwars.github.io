Most product teams share the same problem: the app changes every sprint, and the step-by-step guides that explain it do not. Writing a good how-to guide means clicking through the flow, taking a screenshot at each step, cropping it, writing the steps and keeping them in order. It is slow, nobody enjoys it, and the result goes out of date the moment a button moves.

DocuTrail is my attempt to hand that job to an agent. You give it a URL and a goal, such as "How to create a document store", and it opens a real browser, works through the flow itself, captures screenshots along the way and writes a Docusaurus guide in MDX. Then a person reviews the result before anything is published.

```bash
docutrail run https://app.example.com/stores \
  --goal "How to create a document store" \
  --screenshots \
  --docusaurus ~/projects/docs-site
```

This post covers how it works and the design decisions that mattered most.

## How a run works

<figure class="flow">
<div class="flow-grid">
<section class="flow-group flow-loop">
<p class="flow-tag">Agent loop</p>
<ol class="flow-steps">
<li><span class="flow-num">1</span><strong>Read the page</strong><span>Extract what a person would see</span></li>
<li><span class="flow-num">2</span><strong>Decide one action</strong><span>The model picks the next step, or stops</span></li>
<li><span class="flow-num">3</span><strong>Act and capture</strong><span>Run it in the browser and take a screenshot</span></li>
</ol>
<div class="flow-return" aria-hidden="true"><span>repeats until the goal is done</span></div>
</section>
<section class="flow-group flow-after">
<p class="flow-tag">Then</p>
<ol class="flow-steps" start="4">
<li><span class="flow-num">4</span><strong>Write the guide</strong><span>MDX page, screenshots and sidebar entry</span></li>
<li><span class="flow-num">5</span><strong>Review</strong><span>A person approves or corrects it, and every change is versioned</span></li>
</ol>
</section>
</div>
<figcaption>The loop ends when the model reports the goal is done, or after 15 actions as a safety limit.</figcaption>
</figure>

The core modules are plain business logic with no CLI or API code in them. The command-line tool (Typer and Rich) and the REST API (FastAPI) both import the same functions, so every feature works the same way in both.

## Decision 1: the model reads the page like a person

An earlier version of DocuTrail had the model detect steps as CSS selectors. That breaks quickly. Class names are generated, IDs change between builds, and a selector the model invents for one page means nothing on the next.

So DocuTrail never shows the model the DOM structure. For each page it extracts only what a person would read: visible text, buttons, form fields by their labels, links, headings and status messages. The model has to answer in those same terms. Every action it returns names an element by its role and visible text, its label or its placeholder, and Playwright finds it with its accessibility locators:

```python
if lt == "role":
    locator = page.get_by_role(lv, name=ln)
elif lt == "label":
    locator = page.get_by_label(ln)
elif lt == "placeholder":
    locator = page.get_by_placeholder(ln)
```

This has a nice side effect. The words the agent uses to find a button are the same words a reader will look for, so the generated steps say "Click **Create store**" rather than describing markup.

Real pages often repeat labels, such as two **Save** buttons or an **Edit** link on every table row. The model can return a `match_index` to say which occurrence it means, counted from the top of the page. If Playwright still finds several matches, DocuTrail falls back to the first visible one and logs a warning rather than failing the run.

## Decision 2: one action at a time, with clear stopping rules

Instead of asking the model to plan the whole flow up front, the loop asks for a single next action, runs it, reads the new page and asks again. Each answer is structured JSON: a short description of the current page, the form fields visible right now, any wizard progress ("Step 2 of 3"), the next action, a screenshot label and an `is_done` flag.

Deciding when to stop turned out to matter as much as deciding what to do. The prompt spells out when the goal counts as achieved: a success message is visible, a detail page appears after a create or edit flow, the last wizard step was submitted, there is no meaningful next action, or an unrecoverable error appeared. The model also reports why it stopped. On top of that, the loop has a hard cap of 15 iterations by default, so a confused run ends instead of clicking forever.

## Decision 3: a person stays in the loop

Generated documentation that nobody checks is worse than none, so review is built in rather than bolted on. After the guide is generated, the CLI shows a preview and asks whether it is correct. If not, you choose what is wrong: the steps, one step's wording, missing steps, the wrong page, the order or the screenshots. Each choice triggers a targeted fix instead of starting over, and the loop repeats until you approve.

Every change is saved to a revision history with a version number, timestamp, feedback type, affected steps and a summary, so you can see how a guide got to its final form.

The REST API follows the same idea for teams that want a web front end. A job moves through `pending`, `extracting`, `analyzing`, `running` and `generating`, then pauses at `awaiting_feedback` so a client can show the steps and submit corrections. Progress streams to the client in real time over server-sent events.

## Decision 4: any model, including local ones

The model calls go through LiteLLM, so DocuTrail works with Gemini, Claude, OpenAI, Groq and Mistral out of the box, plus any LiteLLM-compatible endpoint. That covers self-hosted and local models through Ollama, LM Studio or vLLM, which matters when the app being documented is internal and screenshots should not leave the company network.

It can also use an installed Claude Code CLI as the backend, reusing its existing login, so no API key is needed for that option.

## Decision 5: documenting pages behind a login

Most flows worth documenting sit behind sign-in, and many companies use SSO or multi-factor authentication that no script should try to automate. DocuTrail avoids the problem: it opens a visible browser, you log in yourself once, and it saves the browser's session state for that domain. Later runs for the same domain load the saved session automatically. Custom headers and cookie files are supported too, for setups that need them.

## Beyond a single guide

A single flow is useful, but products are organized around features. The `module` command documents a whole feature in three phases. First it crawls the relevant pages. Then the model plans a set of documents: an overview, how-to guides and reference pages. Finally it generates each one, running the browser loop only for the how-to guides. The output is a self-contained folder with its own sidebar category and images, ready to drop into a Docusaurus site.

## Limits worth knowing

Reading pages by visible text is the main strength, and also the main limit. Icon-only buttons with no accessible label give the model nothing to name, so apps with good accessibility labels document much better. That is one more reason to label your buttons properly.

The agent also really clicks. A flow that creates or deletes data will do exactly that, so it belongs on a staging environment or a test account, not production.

## What I learned

The biggest lesson was that reliability came from constraints, not from a smarter model. Limiting the model to what a person can see, asking for one action at a time, writing the stopping rules down explicitly and keeping a person in charge of the final result did more for quality than any change of model.

That is the same thread that runs through the rest of my work on agents: give them a narrow, well-defined way to act, and make it easy for people to see and correct what they did.
