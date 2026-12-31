(function () {
    'use strict';

    angular
        .module('app')
        .component('lycetMain',
        {
            templateUrl : '/app/components/main/main.component.html',
            controller: mainController,
            controllerAs: 'main'
        });
        mainController.$inject = ['$scope', 'lycetService', 'storeService', 'imageService', 'ApiConfig', '$window'];

    function mainController($scope, $service, $store, $image, $apiConfig, $window) {
        $scope.sending = false;
        $scope.config = {};
        $scope.save = saveConfig;
        $scope.openLycet = openLycet;

        activate();

        function activate() {
            var sett = $store.getSettings();
            if (!sett) {
                return;
            }

            $scope.config.endpoint = sett.endpoint;
            $scope.config.token = sett.token;
        }
        
        function saveConfig() {
            var frmConfig = $scope.frmConfig;
            if (frmConfig.$invalid || frmConfig.$pristine) {
                return;
            }

            var config = $scope.config;
            saveSett(config);
            $scope.sending = true;

            $image.toJpg(config.logoContent)
            .then(function (logo) {
                sendConfig(config.token, {
                    logo: logo,
                    certificate: config.certContent.base64
                });
            }, function (err) {
                console.log(err);
                $scope.sending = false;
                swal("Error!", "No se pudo leer el logo, usa una imagen JPG o PNG", "error");
            });
        }

        function sendConfig(token, data) {
            $service.save(token, data)
            .then(function () {
                swal("Guardado!", 'El configuración ha sido guardada', "success");
            }, function (err) {
                console.log(err);
                swal("Error!", "No se pudo guardar", "error");
            })
            .then(function () {
                $scope.sending = false;
            });
        }

        function saveSett(config) {
            var sett = {
                endpoint: config.endpoint,
                token: config.token
            };
            $apiConfig.endpoint = sett.endpoint;
            $store.saveSettings(sett);
        }

        function openLycet() {
            $window.open('https://github.com/giansalex/lycet', '_blank');
        }
    }
})();