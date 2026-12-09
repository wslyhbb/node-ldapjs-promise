import { ok, equal, doesNotThrow } from 'node:assert';
import {
  LDAPError,
  ConnectionError,
  AbandonedError,
  TimeoutError,
  ConstraintViolationError,
  LDAP_OTHER,
  getError,
  LDAPResult
} from '../lib/index.js';

describe('errors', function () {
  it('should create a basic error', function () {
    const msg = 'mymsg';
    const err = new LDAPError(msg, null, null);
    ok(err);
    equal(err.name, 'LDAPError');
    equal(err.code, LDAP_OTHER);
    equal(err.dn, '');
    equal(err.message, msg);
  })

  it('should create a ConstraintViolationError', function () {
    const msg = 'mymsg';
    const err = new ConstraintViolationError(msg, null, null);
    ok(err);
    equal(err.name, 'ConstraintViolationError');
    equal(err.code, 19);
    equal(err.dn, '');
    equal(err.message, msg);
  })

  it('should create "custom" errors', function () {
    const errors = [
      { name: 'ConnectionError', Func: ConnectionError },
      { name: 'AbandonedError', Func: AbandonedError },
      { name: 'TimeoutError', Func: TimeoutError }
    ];

    errors.forEach(function (entry) {
      const msg = entry.name + 'msg';
      const err = new entry.Func(msg);
      ok(err);
      equal(err.name, entry.name);
      equal(err.code, LDAP_OTHER);
      equal(err.dn, '');
      equal(err.message, msg);
    });
  });

  it('should return a generic error for an unknown result code', function () {
    // Status codes outside the known table (e.g. reserved/unassigned values)
    // must not crash getError by dereferencing an undefined entry.
    const res = new LDAPResult({ status: 22 });
    let err;
    doesNotThrow(function () {
      err = getError(res);
    });
    ok(err instanceof LDAPError);
    equal(err.code, LDAP_OTHER);
  });
});
