<script lang="ts">
	import {
		CheckoutAddressForm,
		createEmptyAddress,
		validateAddress,
		type CheckoutAddressData,
		type CheckoutSubdivisionOption,
		type CheckoutValidationError,
	} from "#lib/index.js";
	import { t_default } from "#lib/components/Checkout/_internal/checkout-i18n-defaults.js";
	import Button from "#lib/components/Button/Button.svelte";
	import FieldSwitch from "#lib/components/Input/FieldSwitch.svelte";
	import FieldSelect from "#lib/components/Input/FieldSelect.svelte";
	import FieldInput from "#lib/components/Input/FieldInput.svelte";

	// --- Interactive demo state ---
	let address = $state<CheckoutAddressData>(createEmptyAddress());
	let errors = $state<CheckoutValidationError[]>([]);

	function handleValidate() {
		errors = validateAddress(address, "shipping", t_default);
	}

	function handleReset() {
		address = createEmptyAddress();
		errors = [];
	}

	// --- Controls ---
	let showName = $state(true);
	let showStreet = $state(true);
	let showCity = $state(true);
	let showStateOrRegion = $state(true);
	let showPostalCode = $state(true);
	let showCountry = $state(true);
	let showPhone = $state(true);
	let useCustomCountry = $state(false);

	let fieldsConfig = $derived({
		name: showName,
		street: showStreet,
		city: showCity,
		state_or_region: showStateOrRegion,
		postal_code: showPostalCode,
		country: showCountry,
		phone: showPhone,
	});

	// --- Billing demo ---
	let billingAddress = $state<CheckoutAddressData>(createEmptyAddress());
	let billingErrors = $state<CheckoutValidationError[]>([]);

	function handleBillingValidate() {
		billingErrors = validateAddress(billingAddress, "billing", t_default);
	}

	// --- Custom required fields demo ---
	let minimalAddress = $state<CheckoutAddressData>(createEmptyAddress());
	let minimalErrors = $state<CheckoutValidationError[]>([]);
	const minimalRequired = ["name", "city", "country"];

	function handleMinimalValidate() {
		const errs: CheckoutValidationError[] = [];
		for (const field of minimalRequired) {
			const value = minimalAddress[field as keyof CheckoutAddressData];
			if (!value || !String(value).trim()) {
				const label = t_default(`checkout.address.${field}_label`);
				errs.push({
					field: `minimal.${field}`,
					message: t_default("checkout.address.field_required", { field: label }),
				});
			}
		}
		minimalErrors = errs;
	}

	// --- US-style demo (state_or_region required) ---
	let usAddress = $state<CheckoutAddressData>(createEmptyAddress());
	let usErrors = $state<CheckoutValidationError[]>([]);
	const usRequired = [
		"name",
		"street",
		"city",
		"state_or_region",
		"postal_code",
		"country",
	];

	function handleUsValidate() {
		const errs: CheckoutValidationError[] = [];
		for (const field of usRequired) {
			const value = usAddress[field as keyof CheckoutAddressData];
			if (!value || !String(value).trim()) {
				const label = t_default(`checkout.address.${field}_label`);
				errs.push({
					field: `us.${field}`,
					message: t_default("checkout.address.field_required", { field: label }),
				});
			}
		}
		usErrors = errs;
	}

	// --- Subdivision select demo (country-aware state/region) ---
	// stuic ships no subdivision data — these demo subsets stand in for the
	// consumer-provided lists (e.g. the full 51-entry USPS list in a real shop).
	const US_STATES: CheckoutSubdivisionOption[] = [
		{ code: "AZ", name: "Arizona" },
		{ code: "CA", name: "California" },
		{ code: "CO", name: "Colorado" },
		{ code: "FL", name: "Florida" },
		{ code: "MI", name: "Michigan" },
		{ code: "MN", name: "Minnesota" },
		{ code: "NY", name: "New York" },
		{ code: "OR", name: "Oregon" },
		{ code: "TX", name: "Texas" },
		{ code: "WA", name: "Washington" },
	];
	const CA_PROVINCES: CheckoutSubdivisionOption[] = [
		{ code: "AB", name: "Alberta" },
		{ code: "BC", name: "British Columbia" },
		{ code: "MB", name: "Manitoba" },
		{ code: "ON", name: "Ontario" },
		{ code: "QC", name: "Quebec" },
	];
	const SUBDIVISIONS = { US: US_STATES, CA: CA_PROVINCES };

	let subAddress = $state<CheckoutAddressData>({
		...createEmptyAddress(),
		country: "US",
	});
	let subRequired = $state(true);
	let subForm = $state<CheckoutAddressForm>();
	let subValid = $state<boolean | null>(null);

	function seedSubState(v: string) {
		subAddress.state_or_region = v;
		subValid = null;
	}

	// --- Custom stateField snippet demo ---
	let customStateAddress = $state<CheckoutAddressData>({
		...createEmptyAddress(),
		country: "US",
	});

	// --- Country options for custom selector demo (free-text fallback) ---
	const COUNTRIES = [
		"United States",
		"Canada",
		"United Kingdom",
		"Germany",
		"France",
		"Czech Republic",
		"Slovakia",
		"Austria",
	];

	// --- Localized country names (Slovak) for the i18n demo ---
	const COUNTRY_NAMES_SK: Record<string, string> = {
		SK: "Slovensko",
		CZ: "Česko",
		AT: "Rakúsko",
		DE: "Nemecko",
		FR: "Francúzsko",
		GB: "Spojené kráľovstvo",
		US: "Spojené štáty",
		IT: "Taliansko",
		ES: "Španielsko",
		PL: "Poľsko",
		HU: "Maďarsko",
	};

	let localizedAddress = $state<CheckoutAddressData>(createEmptyAddress());
</script>

<h1 class="text-2xl font-bold mb-8">CheckoutAddressForm</h1>

<!-- ============== INTERACTIVE DEMO ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Interactive</h2>
	<p class="text-sm opacity-60 mb-4">
		Full address form with configurable fields and validation.
	</p>

	<div class="max-w-full mb-4 space-y-2">
		<FieldSwitch
			bind:checked={showName}
			label="Show Name"
			name="show-name"
			renderSize="sm"
		/>
		<FieldSwitch
			bind:checked={showStreet}
			label="Show Street"
			name="show-street"
			renderSize="sm"
		/>
		<FieldSwitch
			bind:checked={showCity}
			label="Show City"
			name="show-city"
			renderSize="sm"
		/>
		<FieldSwitch
			bind:checked={showStateOrRegion}
			label="Show State / Region"
			name="show-state-or-region"
			renderSize="sm"
		/>
		<FieldSwitch
			bind:checked={showPostalCode}
			label="Show Postal Code"
			name="show-postal-code"
			renderSize="sm"
		/>
		<FieldSwitch
			bind:checked={showCountry}
			label="Show Country"
			name="show-country"
			renderSize="sm"
		/>
		<FieldSwitch
			bind:checked={showPhone}
			label="Show Phone"
			name="show-phone"
			renderSize="sm"
		/>
		<FieldSwitch
			bind:checked={useCustomCountry}
			label="Use custom country selector"
			name="use-custom-country"
			renderSize="sm"
		/>
	</div>

	<div class="max-w-full">
		{#if useCustomCountry}
			<CheckoutAddressForm
				bind:address
				label="shipping"
				{errors}
				fields={fieldsConfig}
				preferredCountries={["SK", "CZ", "AT", "DE"]}
				phoneFieldProps={{
					defaultCountry: "SK",
					preferredCountries: ["SK", "CZ", "AT", "DE"],
				}}
			>
				{#snippet countryField({ value, onchange, error, label: fieldLabel, id })}
					<FieldSelect
						options={COUNTRIES}
						{value}
						onchange={(e) => onchange(e.currentTarget.value)}
						label={fieldLabel}
						{id}
						name={id}
						required
					/>
				{/snippet}
			</CheckoutAddressForm>
		{:else}
			<CheckoutAddressForm
				bind:address
				label="shipping"
				{errors}
				fields={fieldsConfig}
				preferredCountries={["SK", "CZ", "AT", "DE"]}
				phoneFieldProps={{
					defaultCountry: "SK",
					preferredCountries: ["SK", "CZ", "AT", "DE"],
				}}
			/>
		{/if}
	</div>

	<div class="mt-4 flex gap-2">
		<Button size="sm" class="border px-3" onclick={handleValidate}>Validate</Button>
		<Button size="sm" class="border px-3" onclick={handleReset}>Reset</Button>
	</div>

	{#if errors.length > 0}
		<div class="mt-4">
			<h3 class="text-sm font-semibold mb-1">Validation errors:</h3>
			<pre
				class="text-xs bg-(--stuic-color-muted) p-3 rounded-md overflow-x-auto">{JSON.stringify(
					errors,
					null,
					2
				)}</pre>
		</div>
	{/if}

	<div class="mt-4">
		<h3 class="text-sm font-semibold mb-1">Live address data:</h3>
		<pre
			class="text-xs bg-(--stuic-color-muted) p-3 rounded-md overflow-x-auto">{JSON.stringify(
				address,
				null,
				2
			)}</pre>
	</div>
</section>

<!-- ============== BASIC (MINIMAL PROPS) ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Basic (minimal props)</h2>
	<p class="text-sm opacity-60 mb-4">
		No props — all defaults applied. Label prefix defaults to "address".
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm />
	</div>
</section>

<!-- ============== BILLING ADDRESS ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Billing address</h2>
	<p class="text-sm opacity-60 mb-4">
		Same component with <code>label="billing"</code> — generates billing-prefixed IDs and matches
		billing-prefixed errors.
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm
			bind:address={billingAddress}
			label="billing"
			errors={billingErrors}
		/>
	</div>

	<div class="mt-4 flex gap-2">
		<Button size="sm" class="border px-3" onclick={handleBillingValidate}>
			Validate Billing
		</Button>
		<Button
			size="sm"
			class="border px-3"
			onclick={() => {
				billingAddress = createEmptyAddress();
				billingErrors = [];
			}}
		>
			Reset
		</Button>
	</div>

	{#if billingErrors.length > 0}
		<div class="mt-4">
			<h3 class="text-sm font-semibold mb-1">Billing errors:</h3>
			<pre
				class="text-xs bg-(--stuic-color-muted) p-3 rounded-md overflow-x-auto">{JSON.stringify(
					billingErrors,
					null,
					2
				)}</pre>
		</div>
	{/if}
</section>

<!-- ============== CUSTOM REQUIRED FIELDS ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Custom required fields</h2>
	<p class="text-sm opacity-60 mb-4">
		Only name, city, and country are required. Street, postal code, and phone are
		optional.
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm
			bind:address={minimalAddress}
			label="minimal"
			errors={minimalErrors}
			requiredFields={minimalRequired}
		/>
	</div>

	<div class="mt-4 flex gap-2">
		<Button size="sm" class="border px-3" onclick={handleMinimalValidate}>
			Validate
		</Button>
		<Button
			size="sm"
			class="border px-3"
			onclick={() => {
				minimalAddress = createEmptyAddress();
				minimalErrors = [];
			}}
		>
			Reset
		</Button>
	</div>
</section>

<!-- ============== US-STYLE (STATE REQUIRED) ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">US-style address (state required)</h2>
	<p class="text-sm opacity-60 mb-4">
		<code>state_or_region</code> is visible by default but
		<strong>not</strong> required by default — keeping the component country-agnostic. For
		US-targeted checkouts, opt in by adding it to <code>requiredFields</code> — or better,
		pass <code>subdivisions</code> (see the country-aware subdivision select below), which makes
		the field a fixed select and required automatically.
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm
			bind:address={usAddress}
			label="us"
			errors={usErrors}
			requiredFields={usRequired}
		/>
	</div>

	<div class="mt-4 flex gap-2">
		<Button size="sm" class="border px-3" onclick={handleUsValidate}>Validate</Button>
		<Button
			size="sm"
			class="border px-3"
			onclick={() => {
				usAddress = createEmptyAddress();
				usErrors = [];
			}}
		>
			Reset
		</Button>
	</div>

	{#if usErrors.length > 0}
		<div class="mt-4">
			<h3 class="text-sm font-semibold mb-1">US validation errors:</h3>
			<pre
				class="text-xs bg-(--stuic-color-muted) p-3 rounded-md overflow-x-auto">{JSON.stringify(
					usErrors,
					null,
					2
				)}</pre>
		</div>
	{/if}
</section>

<!-- ============== SUBDIVISION SELECT ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Country-aware subdivision select</h2>
	<p class="text-sm opacity-60 mb-4">
		<code>subdivisions</code> — lists keyed by UPPERCASE ISO country code (demo: US + CA
		subsets; stuic ships no data). When the selected country has a list, State / Region
		becomes a fixed select storing the canonical <code>code</code>; other countries keep
		free text, verbatim. While the select is active the field is required by default (<code>
			subdivisionRequired
		</code>). Legacy values self-heal — seed "Michigan" or "mi" and watch the live data
		become "MI"; "Narnia" is preserved and renders unselected. Switch US → CA → US: the
		stored code survives the round-trip.
	</p>

	<div class="max-w-full mb-4">
		<FieldSwitch
			bind:checked={subRequired}
			label="subdivisionRequired"
			name="sub-required"
			renderSize="sm"
		/>
	</div>

	<div class="max-w-lg">
		<CheckoutAddressForm
			bind:this={subForm}
			bind:address={subAddress}
			label="sub"
			subdivisions={SUBDIVISIONS}
			subdivisionRequired={subRequired}
			preferredCountries={["US", "CA", "SK"]}
		/>
	</div>

	<div class="mt-4 flex flex-wrap gap-2">
		<Button size="sm" class="border px-3" onclick={() => seedSubState("Michigan")}>
			Seed "Michigan"
		</Button>
		<Button size="sm" class="border px-3" onclick={() => seedSubState("mi")}>
			Seed "mi"
		</Button>
		<Button size="sm" class="border px-3" onclick={() => seedSubState("Narnia")}>
			Seed "Narnia"
		</Button>
		<Button size="sm" class="border px-3" onclick={() => seedSubState("")}>
			Clear state
		</Button>
		<Button
			size="sm"
			class="border px-3"
			onclick={() => (subValid = subForm?.validate() ?? null)}
		>
			validate()
		</Button>
		<Button
			size="sm"
			class="border px-3"
			onclick={() => {
				subAddress = { ...createEmptyAddress(), country: "US" };
				subValid = null;
			}}
		>
			Reset
		</Button>
	</div>

	{#if subValid !== null}
		<p class="mt-2 text-sm">
			validate() → <code>{subValid}</code>
		</p>
	{/if}

	<div class="mt-4">
		<h3 class="text-sm font-semibold mb-1">Live address data:</h3>
		<pre
			class="text-xs bg-(--stuic-color-muted) p-3 rounded-md overflow-x-auto">{JSON.stringify(
				subAddress,
				null,
				2
			)}</pre>
	</div>
</section>

<!-- ============== CUSTOM STATE FIELD SNIPPET ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Custom stateField snippet</h2>
	<p class="text-sm opacity-60 mb-4">
		<code>stateField</code> replaces the built-in field entirely (parity with
		<code>countryField</code>) and receives the active country's <code>options</code> — or
		<code>null</code> when free text would apply, so one snippet drives both modes. Built-in
		reconciliation is off here; the custom control owns the value. This demo renders "Name (CODE)"
		labels with its own empty option, and falls back to a plain input for unlisted countries.
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm
			bind:address={customStateAddress}
			label="customstate"
			subdivisions={SUBDIVISIONS}
			preferredCountries={["US", "CA", "SK"]}
		>
			{#snippet stateField({ value, onchange, label: fieldLabel, id, options })}
				{#if options}
					<FieldSelect
						options={[
							{ label: "— pick —", value: "" },
							...options.map((o) => ({ label: `${o.name} (${o.code})`, value: o.code })),
						]}
						{value}
						onchange={(e) => onchange(e.currentTarget.value)}
						label={fieldLabel}
						{id}
						name={id}
					/>
				{:else}
					<FieldInput
						{value}
						oninput={(e) => onchange(e.currentTarget.value)}
						label="{fieldLabel} (free text)"
						{id}
						name={id}
					/>
				{/if}
			{/snippet}
		</CheckoutAddressForm>
	</div>

	<div class="mt-4">
		<h3 class="text-sm font-semibold mb-1">Live address data:</h3>
		<pre
			class="text-xs bg-(--stuic-color-muted) p-3 rounded-md overflow-x-auto">{JSON.stringify(
				customStateAddress,
				null,
				2
			)}</pre>
	</div>
</section>

<!-- ============== WITHOUT STATE/REGION ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Without state/region field</h2>
	<p class="text-sm opacity-60 mb-4">
		<code>fields=&#123;&#123; state_or_region: false &#125;&#125;</code> hides the state/region
		field — the City + Postal Code row collapses back to 2 columns.
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm fields={{ state_or_region: false }} />
	</div>
</section>

<!-- ============== WITHOUT PHONE ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Without phone field</h2>
	<p class="text-sm opacity-60 mb-4">
		<code>fields=&#123;&#123; phone: false &#125;&#125;</code> hides the phone field.
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm fields={{ phone: false }} />
	</div>
</section>

<!-- ============== UNSTYLED ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Unstyled</h2>
	<p class="text-sm opacity-60 mb-4">
		With <code>unstyled</code> prop — no checkout-specific CSS classes applied. FieldInput styling
		still applies.
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm unstyled class="space-y-4" />
	</div>
</section>

<!-- ============== CSS VARIABLE OVERRIDES ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">CSS variable overrides</h2>
	<p class="text-sm opacity-60 mb-4">Customized via CSS variables on a wrapper.</p>

	<div class="max-w-lg" style="--stuic-checkout-address-gap: 1.5rem;">
		<CheckoutAddressForm />
	</div>
</section>

<!-- ============== PRE-FILLED ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Pre-filled address</h2>
	<p class="text-sm opacity-60 mb-4">
		Address data pre-populated. <code>country</code> is the ISO alpha-2 code.
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm
			address={{
				name: "Jane Doe",
				street: "456 Oak Avenue",
				city: "Portland",
				state_or_region: "OR",
				postal_code: "97201",
				country: "US",
				phone: "+1 (503) 555-0199",
			}}
		/>
	</div>
</section>

<!-- ============== LOCALIZED + PREFERRED COUNTRIES ============== -->
<section class="mb-12">
	<h2 class="text-lg font-bold mb-2">Localized country names + preferred list</h2>
	<p class="text-sm opacity-60 mb-4">
		<code>countryNames</code> overrides displayed names with a custom (Slovak) map.
		<code>preferredCountries</code> pins ISO codes at the top of the dropdown above a divider.
		Search still matches English names too — try typing "germ" or "nemec".
	</p>

	<div class="max-w-lg">
		<CheckoutAddressForm
			bind:address={localizedAddress}
			label="localized"
			preferredCountries={["SK", "CZ", "AT", "DE"]}
			countryNames={COUNTRY_NAMES_SK}
		/>
	</div>

	<div class="mt-4">
		<h3 class="text-sm font-semibold mb-1">Live address data:</h3>
		<pre
			class="text-xs bg-(--stuic-color-muted) p-3 rounded-md overflow-x-auto">{JSON.stringify(
				localizedAddress,
				null,
				2
			)}</pre>
	</div>
</section>
