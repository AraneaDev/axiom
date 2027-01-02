import { describe, expect, it } from 'vitest';

import { parse, parseQuery } from '../index';

const is = (field: string, value: string, operator = '=') => ({
  type: 'comparison',
  field,
  operator,
  value: { type: 'string', value },
});

describe('quoted values in the short form', () => {
  it('takes a value with a space, also when it holds a keyword', () => {
    expect(parse('status:"In Progress"')).toEqual(is('status', 'In Progress'));
    expect(parseQuery('status:"In Progress"').where).toEqual(is('status', 'In Progress'));
  });

  it('leaves the quotes out of a single word', () => {
    expect(parse('label:"frontend"')).toEqual(is('label', 'frontend'));
  });

  it('combines them with other parts, negation and lists', () => {
    expect(parse('status:"In Progress" type:bug')).toEqual({
      type: 'and',
      left: is('status', 'In Progress'),
      right: is('type', 'bug'),
    });
    expect(parse('status:!"In Progress"')).toEqual(is('status', 'In Progress', '!='));
    expect(parse('label:"needs review",bug')).toEqual({
      type: 'in',
      field: 'label',
      values: [
        { type: 'string', value: 'needs review' },
        { type: 'string', value: 'bug' },
      ],
      negated: false,
    });
    expect(parse('label:"a, b"')).toEqual(is('label', 'a, b'));
  });

  it('still reads an operator outside the quotes as the full form', () => {
    expect(parse('title ~ "status:x"')).toMatchObject({ type: 'comparison', field: 'title' });
  });
});
