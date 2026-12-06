<?php

/*
| Tâches planifiées et commandes : un fichier par module dans routes/schedule/
| (payments.php, billing.php, developer.php, …). Lancer : php artisan schedule:work
*/

foreach (glob(__DIR__.'/schedule/*.php') ?: [] as $file) {
    require $file;
}
