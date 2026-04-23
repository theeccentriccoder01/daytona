// Copyright Daytona Platforms Inc.
// SPDX-License-Identifier: Apache-2.0

package io.daytona.sdk.exception;

/**
 * Raised when a resource quota is exceeded (HTTP 402).
 */
public class DaytonaQuotaExceededException extends DaytonaException {
    /**
     * Creates a quota exceeded exception.
     *
     * @param message error description from the API
     */
    public DaytonaQuotaExceededException(String message) {
        super(402, message);
    }
}
