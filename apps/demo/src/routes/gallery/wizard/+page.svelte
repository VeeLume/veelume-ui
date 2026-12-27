<script lang="ts">
	import {
		Wizard,
		WizardDialog,
		Settings,
		Switch,
		Progress,
		Actions,
		Button,
		type WizardHeaderProps,
		type WizardStep
	} from '@veelume/ui';
	import Case from '$lib/gallery/Case.svelte';

	// Three independent specimens, each with its own index so they can sit on
	// one page without fighting.
	let iStatic = $state(0);
	let iGated = $state(1);
	let iReactive = $state(1);
	let iHeader = $state(0);
	let gateOk = $state(false);
	let extras = $state(false);
	let busyDemo = $state(false);
	let inDialog = $state(false);
	let failing = $state(false);
	let why = $state<string>();
	const notedSteps: WizardStep[] = [
		{
			id: 'a',
			title: 'Welcome',
			note: 'What a step is about stands above its content, in the same place in every step.',
			step: plain
		},
		{ id: 'b', title: 'All set', note: 'The first try to finish fails.', step: plain }
	];
	function tryToFinish() {
		failing = true;
		setTimeout(() => {
			failing = false;
			if (why) {
				why = undefined;
				inDialog = false;
			} else why = 'There is no connection. Try again.';
		}, 700);
	}

	const staticSteps: WizardStep[] = [
		{ id: 'a', title: 'Welcome', step: plain },
		{ id: 'b', title: 'Details', step: plain },
		{ id: 'c', title: 'All set', step: plain }
	];

	const gatedSteps = $derived<WizardStep[]>([
		{ id: 'a', title: 'Welcome', step: plain },
		{ id: 'b', title: 'Pick something', canContinue: () => gateOk, step: gateStep },
		{ id: 'c', title: 'All set', step: plain }
	]);

	const reactiveSteps = $derived<WizardStep[]>([
		{ id: 'a', title: 'Welcome', step: plain },
		{ id: 'features', title: 'Choose features', step: featureStep },
		...(extras ? [{ id: 'x', title: 'Extra setup', tag: 'Extras', step: plain }] : []),
		{ id: 'done', title: 'All set', step: plain }
	]);

	const noop = () => {};
</script>

{#snippet pageHeader({ step, index, total, skip }: WizardHeaderProps)}
	<header class="flex items-start gap-3 px-4 pt-4">
		<div class="min-w-0 flex-1">
			<p class="text-xs text-muted-foreground tabular-nums">Step {index + 1} of {total}</p>
			<h2 class="text-xl font-semibold">{step.title}</h2>
		</div>
		{#if skip}<Button variant="ghost" onclick={skip}>Skip</Button>{/if}
	</header>
{/snippet}

{#snippet plain()}
	<p class="text-sm text-muted-foreground">Step body — the app's content, rendered as a snippet.</p>
{/snippet}

{#snippet gateStep()}
	<p class="mb-3 text-sm text-muted-foreground">Next is disabled until this is on.</p>
	<Settings.Row label="I picked something">
		<Switch label="I picked something" checked={gateOk} onchange={(v) => (gateOk = v)} />
	</Settings.Row>
{/snippet}

{#snippet featureStep()}
	<p class="mb-3 text-sm text-muted-foreground">
		Toggling this splices a step in and out — watch the count in the footer.
	</p>
	<Settings.Row label="Extras">
		<Switch label="Extras" checked={extras} onchange={(v) => (extras = v)} />
	</Settings.Row>
{/snippet}

<div class="grid max-w-3xl gap-6">
	<h1 class="text-lg font-semibold">Wizard</h1>

	<p class="-mt-4 text-sm text-muted-foreground">
		The step frame — header, body, footer — and nothing about where it lives. The demo hosts it in a <code
			>Dialog</code
		>
		(Settings → General → Run setup); Starlume runs the same component full-screen. Steps are a reactive
		prop, so a registry-contributed list is just a
		<code>$derived</code> array.
	</p>

	<Case
		title="in a dialog"
		note="WizardDialog has one size for all steps, so the buttons stay under the pointer. The focus begins in the step, not on Skip. A finish that fails says why on the last step, and nothing is lost."
	>
		<Button variant="secondary" onclick={() => (inDialog = true)}>Set up</Button>
		<WizardDialog
			open={inDialog}
			onclose={() => (inDialog = false)}
			label="Set up"
			steps={notedSteps}
			onfinish={tryToFinish}
			onskip={() => (inDialog = false)}
			busy={failing}
			problem={why}
		/>
	</Case>

	<Case
		title="static steps"
		note="Back is always free — it never validates, so a user cannot be trapped. The footer states an exact count rather than a percentage bar."
		frame={false}
	>
		<div class="h-72 overflow-hidden rounded-lg border border-border bg-card">
			<Wizard steps={staticSteps} bind:index={iStatic} onfinish={noop} />
		</div>
	</Case>

	<Case
		title="gated step"
		note="`canContinue` is a GETTER on the step data, read by the wizard — not an imperative API handed to the step. A snippet has no effect scope, so the imperative form would write state during the consumer's render: state_unsafe_mutation, the kit's own documented landmine."
		frame={false}
	>
		<div class="h-72 overflow-hidden rounded-lg border border-border bg-card">
			<Wizard steps={gatedSteps} bind:index={iGated} onfinish={noop} />
		</div>
	</Case>

	<Case
		title="reactive list + tag + skip"
		note="The Hearth-vs-Starlume axis: who supplies the steps. Toggling Extras splices a step in live and the count follows; its `tag` names the contributor. `onskip` is supplied here — omit it and no skip button renders."
		frame={false}
	>
		<div class="h-72 overflow-hidden rounded-lg border border-border bg-card">
			<Wizard steps={reactiveSteps} bind:index={iReactive} onfinish={noop} onskip={noop} />
		</div>
	</Case>

	<Case
		title="custom header"
		note="`header` replaces the Bar when the step heading is a page heading — a full-window host. Body and footer stay the kit's. The snippet receives the step, the clamped index, the total and the skip action (undefined without `onskip`), so it decides where Skip goes."
		frame={false}
	>
		<div class="h-72 overflow-hidden rounded-lg border border-border bg-card">
			<Wizard
				steps={staticSteps}
				bind:index={iHeader}
				onfinish={noop}
				onskip={noop}
				header={pageHeader}
			/>
		</div>
	</Case>

	<Case
		title="busy finish"
		note="Finishing may be async and may fail, so the wizard never closes itself — the caller does, on success. `busy` disables both footer actions meanwhile."
		frame={false}
	>
		<div class="h-72 overflow-hidden rounded-lg border border-border bg-card">
			<Wizard
				steps={staticSteps}
				index={2}
				busy={busyDemo}
				onfinish={() => {
					busyDemo = true;
					setTimeout(() => (busyDemo = false), 1500);
				}}
			/>
		</div>
	</Case>
</div>
