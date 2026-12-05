import lodash from 'lodash';
// Fictional agency content, never customer data or user-supplied templates.
export function headline(client){return lodash.template('Welcome to <%- name %>')({name:client});}
