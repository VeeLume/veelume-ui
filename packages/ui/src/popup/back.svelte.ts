import { beforeNavigate } from '$app/navigation';
import { opened, takesBack } from './back.js';

/**
 * The browser's back, and a phone's, closes this before it leaves the page. For every
 * part that opens over a page; call it while the component is set up.
 *
 * ⚑ It cannot tell the user's back from an app's own `history.back()`. Close what is
 * open first, then go.
 *
 * ⚑ There has to be a page to go back to. On the very first one Android closes the
 * app without asking the page.
 */
export function backCloses(isOpen: () => boolean, close: () => void): void {
	$effect(() => {
		if (isOpen()) return opened(close);
	});
	beforeNavigate((nav) => void takesBack(nav));
}
