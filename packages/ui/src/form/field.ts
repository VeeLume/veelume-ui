/**
 * What a `Field` tells the control inside it: which id its label points to,
 * whether something is wrong, and where that is said. A control on its own finds
 * nothing here and uses its props.
 */
import { getContext, setContext } from 'svelte';

export type FieldContext = {
	readonly id: string;
	readonly invalid: boolean;
	/** The id of the hint or the message under the control. */
	readonly note: string | undefined;
};

const FIELD = Symbol('veelume-ui-field');

export const setFieldContext = (field: FieldContext): FieldContext => setContext(FIELD, field);
export const getFieldContext = (): FieldContext | undefined => getContext(FIELD);
