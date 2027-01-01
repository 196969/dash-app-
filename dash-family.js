/* Item 667 · the eight standalones, read into the main Dash Raptor, Dash Brain and Second Seat (the Chair, 1 Jan 2027).
   While Dash Raptor is open and the owner is signed in, it asks the database for one reading of every app: counts, totals, what is late and what is
   waiting. No name, note, score or dispute ever crosses. It is kept in connectors.family, so Brain, Ask and the live links read the same record.
   It only reads. Nothing in any app is changed from here. */
(function (root) {
  var NAME = { crm: 'Dash Raptor', books: 'Dash Books', growth: 'Dash Growth', legal: 'Dash Legal', ascend: 'Dash Ascend', learn: 'Dash Learning and Development', mentor: 'Dash Mentorship', publishing: 'Dash Publishing' };
  function shape(d) { if (!d || !Array.isArray(d.apps)) return null; return { at: d.at || new Date().toISOString(), apps: d.apps.filter(function (a) { return a && NAME[a.app]; }).map(function (a) { return { app: a.app, name: NAME[a.app], company: String(a.company || ''), records: Number(a.records) || 0, last: a.last || '', figures: (a.figures || []).slice(0, 6), late: (a.late || []).slice(0, 8), soon: (a.soon || []).slice(0, 8) }; }) }; }
  function Runner(client, host) {
    var timer = null, me = this;
    this.run = function () { return Promise.resolve(client.rpc('dash_family_pulse', {})).then(function (r) { var P = r && !r.error ? shape(r.data) : null; if (P && P.apps.length) host.family.keep(P); return P; }, function () { return null; }); };
    this.start = function () { me.stop(); me.run(); timer = setInterval(function () { if (typeof document === 'undefined' || !document.hidden) me.run(); }, 300000); };
    this.stop = function () { if (timer) clearInterval(timer); timer = null; };
  }
  var api = { Runner: Runner, shape: shape, NAME: NAME }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DashFamily = api;
})(typeof window !== 'undefined' ? window : this);
