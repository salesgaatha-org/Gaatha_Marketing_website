/* Adds the upload password to every request the admin pages send to the media
   upload Worker (https://upload.gaa-tha.com).

   The password is not stored in the website code. The first time an admin
   uploads or deletes a file the browser asks for it and remembers it on that
   device. If the Worker rejects it, the browser asks again and retries once. */
(function () {
    'use strict';
    var UPLOAD_ORIGIN = 'https://upload.gaa-tha.com';
    var STORE = 'gaatha_upload_key';
    var realFetch = window.fetch.bind(window);

    function saved() {
        try { return localStorage.getItem(STORE) || ''; } catch (_) { return ''; }
    }
    function ask(message) {
        var key = (window.prompt(message) || '').trim();
        try { if (key) localStorage.setItem(STORE, key); } catch (_) {}
        return key;
    }
    function forget() {
        try { localStorage.removeItem(STORE); } catch (_) {}
    }
    function send(url, init, key) {
        var headers = new Headers((init && init.headers) || {});
        headers.set('X-Upload-Key', key);
        return realFetch(url, Object.assign({}, init, { headers: headers }));
    }

    window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : '';
        if (url.indexOf(UPLOAD_ORIGIN) !== 0) return realFetch(input, init);

        var key = saved() || ask('Enter the media upload password:');
        if (!key) return Promise.reject(new Error('Upload cancelled: no upload password entered'));

        return send(url, init, key).then(function (res) {
            if (res.status !== 401) return res;
            forget();
            var again = ask('That upload password was not accepted. Enter it again:');
            if (!again) return res;
            return send(url, init, again).then(function (res2) {
                if (res2.status === 401) forget();
                return res2;
            });
        });
    };
})();
