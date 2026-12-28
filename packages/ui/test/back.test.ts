import assert from 'node:assert/strict';
import { test } from 'node:test';
import { opened, takesBack } from '../src/popup/back.ts';

/** A way back that counts how often it was stopped. */
const way = (type = 'popstate', willUnload = false) => {
	const nav = { type, willUnload, stopped: 0, cancel: () => void nav.stopped++ };
	return nav;
};

test('with nothing open, back leaves the page', () => {
	const nav = way();
	assert.equal(takesBack(nav), false);
	assert.equal(nav.stopped, 0);
});

test('back closes what is in front, one thing at a time', () => {
	const closed: string[] = [];
	const endDialog = opened(() => {
		closed.push('dialog');
		endDialog();
	});
	const endList = opened(() => {
		closed.push('list');
		endList();
	});

	const first = way();
	assert.equal(takesBack(first), true);
	assert.deepEqual(closed, ['list']);
	// The dialog under it and a form's guard hear of the same way back.
	assert.equal(takesBack(first), true);
	assert.equal(first.stopped, 1);
	assert.deepEqual(closed, ['list']);

	assert.equal(takesBack(way()), true);
	assert.deepEqual(closed, ['list', 'dialog']);
	assert.equal(takesBack(way()), false);
});

test('what refuses to close keeps the page as well', () => {
	const end = opened(() => {});
	const nav = way();
	assert.equal(takesBack(nav), true);
	assert.equal(nav.stopped, 1);
	end();
});

test('a link or a closing window is not a way back', () => {
	const end = opened(() => assert.fail('closed'));
	assert.equal(takesBack(way('link')), false);
	assert.equal(takesBack(way('goto')), false);
	assert.equal(takesBack(way('popstate', true)), false);
	end();
});

test('closing the one below leaves the one in front', () => {
	const closed: string[] = [];
	const endLower = opened(() => closed.push('lower'));
	const endUpper = opened(() => closed.push('upper'));
	endLower();
	takesBack(way());
	assert.deepEqual(closed, ['upper']);
	endUpper();
	endUpper();
	assert.equal(takesBack(way()), false);
});
