(function () {
    'use strict';

    angular
        .module('app')
        .factory('imageService', imageService);

    imageService.$inject = ['$q', '$window'];

    function imageService($q, $window) {
        var JPG_HEAD = '/9j/'; // FF D8 FF en base64
        var JPG_QUALITY = 0.92;
        var service = {
            toJpg: toJpg
        };

        return service;

        /**
         * Convierte la imagen a JPG, el único formato que acepta Lycet para el logo.
         *
         * @param {{filetype: string, base64: string}} file
         * @returns {Promise<string>} JPG en base64
         */
        function toJpg(file) {
            if (file.base64.indexOf(JPG_HEAD) === 0) {
                return $q.resolve(file.base64);
            }

            return $q(function (resolve, reject) {
                var image = new $window.Image();
                image.onload = function () {
                    if (!image.naturalWidth || !image.naturalHeight) {
                        reject(new Error('Imagen sin dimensiones'));
                        return;
                    }

                    resolve(draw(image));
                };
                image.onerror = function () {
                    reject(new Error('Imagen no válida'));
                };
                image.src = 'data:' + file.filetype + ';base64,' + file.base64;
            });
        }

        function draw(image) {
            var canvas = $window.document.createElement('canvas');
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;

            var context = canvas.getContext('2d');
            // JPG no tiene transparencia: sin fondo, se vería negro.
            context.fillStyle = '#fff';
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0);

            return canvas.toDataURL('image/jpeg', JPG_QUALITY).split(',')[1];
        }
    }
})();
