<?php

use Illuminate\Support\Facades\Schedule;

// Webhooks sortants : relance des tentatives échues.
Schedule::command('kassa:webhooks:dispatch-due')->everyMinute()->withoutOverlapping();

// Purge : idempotence (24 h) et journaux d'appels API (90 jours).
Schedule::command('kassa:developer:purge')->hourly()->withoutOverlapping();
