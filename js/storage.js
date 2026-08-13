(function (root) {
  var KEY = "shipper-info:v1";

  function uid() {
    return "sp_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return { shippers: [] };
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.shippers)) return { shippers: [] };
      return parsed;
    } catch (err) {
      return { shippers: [] };
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function list() {
    return load().shippers.slice().sort(function (a, b) {
      if (a.isDefault && !b.isDefault) return -1;
      if (!a.isDefault && b.isDefault) return 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  }

  function get(id) {
    return load().shippers.find(function (item) {
      return item.id === id;
    }) || null;
  }

  function upsert(data) {
    var state = load();
    var now = Date.now();
    var existing = data.id
      ? state.shippers.find(function (item) {
          return item.id === data.id;
        })
      : null;

    if (data.isDefault) {
      state.shippers.forEach(function (item) {
        item.isDefault = false;
      });
    }

    if (existing) {
      Object.assign(existing, data, { updatedAt: now });
    } else {
      state.shippers.push(
        Object.assign({}, data, {
          id: uid(),
          createdAt: now,
          updatedAt: now,
        })
      );
    }

    if (state.shippers.length === 1) {
      state.shippers[0].isDefault = true;
    }

    save(state);
    return existing || state.shippers[state.shippers.length - 1];
  }

  function remove(id) {
    var state = load();
    var removed = state.shippers.find(function (item) {
      return item.id === id;
    });
    state.shippers = state.shippers.filter(function (item) {
      return item.id !== id;
    });
    if (removed && removed.isDefault && state.shippers[0]) {
      state.shippers[0].isDefault = true;
    }
    save(state);
  }

  function setDefault(id) {
    var state = load();
    state.shippers.forEach(function (item) {
      item.isDefault = item.id === id;
      if (item.isDefault) item.updatedAt = Date.now();
    });
    save(state);
  }

  root.ShipperStorage = {
    list: list,
    get: get,
    upsert: upsert,
    remove: remove,
    setDefault: setDefault,
  };
})(window);
