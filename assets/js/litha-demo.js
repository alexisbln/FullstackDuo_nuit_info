/* Démo du composant litha-coffee-loader (page litha-demo.html). */
(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); };
    var log = function (t) { $("demo-log").textContent = t; };
    var loader = new window.LithaCoffeeLoader.CoffeeLoader({
        onStart: function () { log("start() : fenêtre ouverte"); },
        onComplete: function () { log("onComplete : le café est prêt"); },
        onStop: function () { log("onStop : fenêtre fermée"); }
    });

    function read() {
        return {
            drink: $("drink").value,
            locale: $("locale").value,
            steam: $("steam").checked,
            beans: $("beans").checked,
            sound: $("sound").checked,
            dismissible: $("dismissible").checked,
            autoHide: $("autoHide").checked,
            colors: { card: $("card").value, machine: $("machine").value, accent: $("accent").value }
        };
    }

    var timer = null;
    $("btn-indet").addEventListener("click", function () {
        clearInterval(timer);
        loader.start(read());
        setTimeout(function () { loader.complete(); }, 4000);
    });
    $("btn-sim").addEventListener("click", function () {
        clearInterval(timer);
        loader.start(read());
        var p = 0;
        setTimeout(function () {
            timer = setInterval(function () {
                p = Math.min(100, p + 4 + Math.random() * 9);
                loader.setProgress(p);
                if (p >= 100) clearInterval(timer);
            }, 280);
        }, 1200); /* 1,2 s en durée indéterminée, puis vraie progression */
    });
})();
