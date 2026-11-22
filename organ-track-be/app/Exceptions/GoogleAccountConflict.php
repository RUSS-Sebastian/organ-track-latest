<?php

namespace App\Exceptions;

use RuntimeException;

/** The email belongs to an account already linked to a different Google identity. */
class GoogleAccountConflict extends RuntimeException
{
}
