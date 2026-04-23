/*
 * Copyright Daytona Platforms Inc.
 * SPDX-License-Identifier: AGPL-3.0
 */

import { create, toJson } from '@bufbuild/protobuf'
import {
  CreateSandboxPayloadSchema,
  StartSandboxPayloadSchema,
  StopSandboxPayloadSchema,
  ResizeSandboxPayloadSchema,
  UpdateNetworkSettingsPayloadSchema,
  PullSnapshotPayloadSchema,
  InspectSnapshotInRegistryPayloadSchema,
  ForkSandboxPayloadSchema,
  SnapshotSandboxPayloadSchema,
  RegistrySchema,
  VolumeSchema,
} from '@daytona/runner-proto'
import { JobPayloadFactory } from './job-payload.factory'
import { Sandbox } from '../entities/sandbox.entity'
import { BuildInfo } from '../entities/build-info.entity'
import { DockerRegistry } from '../../docker-registry/entities/docker-registry.entity'

export class ProtoJobPayloadFactory implements JobPayloadFactory {
  readonly schemaVersion: string

  constructor() {
    // Derive schema version from the proto package name embedded in the generated schema.
    // e.g. "runner.v1alpha1.CreateSandboxPayload" → "runner.v1alpha1"
    const parts = CreateSandboxPayloadSchema.typeName.split('.')
    this.schemaVersion = parts.slice(0, -1).join('.')
  }

  private toRegistryProto(registry: DockerRegistry) {
    return create(RegistrySchema, {
      url: registry.url.replace(/^(https?:\/\/)/, ''),
      username: registry.username ?? undefined,
      password: registry.password ?? undefined,
      project: registry.project ?? undefined,
    })
  }

  createSandboxPayload(
    sandbox: Sandbox,
    snapshotRef: string,
    registry?: DockerRegistry,
    entrypoint?: string[],
    metadata?: { [key: string]: string },
    otelEndpoint?: string,
    skipStart?: boolean,
  ): Record<string, any> {
    return toJson(
      CreateSandboxPayloadSchema,
      create(CreateSandboxPayloadSchema, {
        id: sandbox.id,
        userId: sandbox.organizationId,
        snapshot: snapshotRef,
        osUser: sandbox.osUser,
        cpuQuota: BigInt(sandbox.cpu),
        gpuQuota: BigInt(sandbox.gpu),
        memoryQuota: BigInt(sandbox.mem),
        storageQuota: BigInt(sandbox.disk),
        env: sandbox.env ?? {},
        registry: registry ? this.toRegistryProto(registry) : undefined,
        entrypoint: entrypoint ?? [],
        volumes:
          sandbox.volumes?.map((volume) =>
            create(VolumeSchema, {
              volumeId: volume.volumeId,
              mountPath: volume.mountPath,
              subpath: volume.subpath,
            }),
          ) ?? [],
        networkBlockAll: sandbox.networkBlockAll,
        networkAllowList: sandbox.networkAllowList,
        metadata: metadata ?? {},
        authToken: sandbox.authToken,
        otelEndpoint: otelEndpoint,
        skipStart: skipStart,
        organizationId: sandbox.organizationId,
        regionId: sandbox.region,
      }),
    ) as Record<string, any>
  }

  startSandboxPayload(authToken: string, metadata?: { [key: string]: string }): Record<string, any> {
    return toJson(
      StartSandboxPayloadSchema,
      create(StartSandboxPayloadSchema, {
        authToken,
        metadata: metadata ?? {},
      }),
    ) as Record<string, any>
  }

  stopSandboxPayload(force?: boolean): Record<string, any> {
    return toJson(
      StopSandboxPayloadSchema,
      create(StopSandboxPayloadSchema, {
        force,
      }),
    ) as Record<string, any>
  }

  recoverSandboxPayload(_sandbox: Sandbox): Record<string, any> {
    throw new Error('recoverSandbox is not supported for proto runners')
  }

  createBackupPayload(_backupSnapshotName: string, _registry?: DockerRegistry): Record<string, any> {
    throw new Error('createBackup is not supported for proto runners')
  }

  buildSnapshotPayload(
    _buildInfo: BuildInfo,
    _organizationId?: string,
    _sourceRegistries?: DockerRegistry[],
    _registry?: DockerRegistry,
    _pushToInternalRegistry?: boolean,
  ): Record<string, any> {
    throw new Error('buildSnapshot is not supported for proto runners')
  }

  pullSnapshotPayload(
    snapshotName: string,
    registry?: DockerRegistry,
    destinationRegistry?: DockerRegistry,
    destinationRef?: string,
    newTag?: string,
  ): Record<string, any> {
    return toJson(
      PullSnapshotPayloadSchema,
      create(PullSnapshotPayloadSchema, {
        snapshot: snapshotName,
        registry: registry ? this.toRegistryProto(registry) : undefined,
        destinationRegistry: destinationRegistry ? this.toRegistryProto(destinationRegistry) : undefined,
        destinationRef,
        newTag,
      }),
    ) as Record<string, any>
  }

  inspectSnapshotInRegistryPayload(snapshotName: string, registry?: DockerRegistry): Record<string, any> {
    return toJson(
      InspectSnapshotInRegistryPayloadSchema,
      create(InspectSnapshotInRegistryPayloadSchema, {
        snapshot: snapshotName,
        registry: registry ? this.toRegistryProto(registry) : undefined,
      }),
    ) as Record<string, any>
  }

  updateNetworkSettingsPayload(
    networkBlockAll?: boolean,
    networkAllowList?: string,
    networkLimitEgress?: boolean,
  ): Record<string, any> {
    return toJson(
      UpdateNetworkSettingsPayloadSchema,
      create(UpdateNetworkSettingsPayloadSchema, {
        networkBlockAll,
        networkAllowList,
        networkLimitEgress,
      }),
    ) as Record<string, any>
  }

  forkSandboxPayload(sourceSandboxId: string, newSandboxId: string): Record<string, any> {
    return toJson(
      ForkSandboxPayloadSchema,
      create(ForkSandboxPayloadSchema, {
        sourceSandboxId,
        newSandboxId,
      }),
    ) as Record<string, any>
  }

  createSnapshotFromSandboxPayload(
    sandboxId: string,
    snapshotName: string,
    organizationId: string,
    registry?: DockerRegistry,
  ): Record<string, any> {
    return toJson(
      SnapshotSandboxPayloadSchema,
      create(SnapshotSandboxPayloadSchema, {
        sandboxId,
        name: snapshotName,
        organizationId,
        registry: registry ? this.toRegistryProto(registry) : undefined,
      }),
    ) as Record<string, any>
  }

  resizeSandboxPayload(cpu?: number, memory?: number, disk?: number): Record<string, any> {
    return toJson(
      ResizeSandboxPayloadSchema,
      create(ResizeSandboxPayloadSchema, {
        cpu: BigInt(cpu ?? 0),
        gpu: BigInt(0),
        memory: BigInt(memory ?? 0),
        disk: BigInt(disk ?? 0),
      }),
    ) as Record<string, any>
  }
}
