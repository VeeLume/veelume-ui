/**
 * The demo's shortcuts, in one place. The root layout imports it, so the settings
 * list them before the page they belong to was ever opened.
 */
import { defineShortcuts } from '@veelume/ui';

const loans = () => 'Loans';
const orders = () => 'Orders in the workshop';

export const keys = defineShortcuts({
	newLoan: { keys: 'Alt+N', label: () => 'New loan', where: loans },
	returned: { keys: 'Alt+R', label: () => 'Return the loan', where: loans },
	deleteDraft: { keys: 'Delete', label: () => 'Delete a draft', where: loans },
	newOrder: { keys: 'Alt+N', label: () => 'New order', where: orders },
	newAppointment: {
		keys: 'Alt+N',
		label: () => 'New appointment',
		where: () => 'Appointments in the workshop'
	},
	newSupplier: {
		keys: 'Alt+N',
		label: () => 'New supplier',
		where: () => 'Suppliers in the workshop'
	}
});
