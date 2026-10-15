"use client";

import {
  AppBar,
  CircularProgressCenter,
  Drawer,
  FireCMS,
  ModeControllerProvider,
  NavigationRoutes,
  Scaffold,
  SideDialogs,
  SnackbarProvider,
  useBuildLocalConfigurationPersistence,
  useBuildModeController,
  useBuildNavigationController,
  useValidateAuthenticator,
} from "@firecms/core";
import {
  FirebaseLoginView,
  type FirebaseSignInProvider,
  useFirebaseAuthController,
  useFirestoreDelegate,
  useInitialiseFirebase,
} from "@firecms/firebase";
import { getAuth } from "firebase/auth";
import { useCallback, useMemo } from "react";

import {
  CMS_ACCESS_DENIED_MESSAGE,
  createAdminAuthenticator,
} from "@/cms/admin-authenticator";
import { cloudinaryStorageSource } from "@/cms/cloudinary-storage-source";
import { animalsCollection } from "@/cms/collections/animals-collection";
import { bundlesCollection } from "@/cms/collections/bundles-collection";
import { busTripCollection } from "@/cms/collections/bus-trip-collection";
import { contactSubmissionsCollection } from "@/cms/collections/contact-submissions-collection";
import { newsCollection } from "@/cms/collections/news-collection";
import { parkAnimalRecordsCollection } from "@/cms/collections/park-animal-records-collection";
import { parksCollection } from "@/cms/collections/parks-collection";
import { productsCollection } from "@/cms/collections/products-collection";
import { regionsCollection } from "@/cms/collections/regions-collection";
import { firebaseConfig } from "@/cms/firebase-config";

export function FireCMSApp() {
  const { firebaseApp, firebaseConfigLoading, configError } =
    useInitialiseFirebase({ firebaseConfig, name: "EnedenCMS" });

  const collectionsBuilder = useCallback(async () => {
    const user = firebaseApp ? getAuth(firebaseApp).currentUser : null;
    if (!user) return [];
    const { claims } = await user.getIdTokenResult();
    if (claims.admin !== true && claims.media === true)
      return claims.partnerParkSlug
        ? [newsCollection, parksCollection, parkAnimalRecordsCollection]
        : [newsCollection];
    const collections = [
      animalsCollection,
      regionsCollection,
      parksCollection,
      parkAnimalRecordsCollection,
      contactSubmissionsCollection,
    ];
    if (claims.admin === true)
      return [
        ...collections,
        newsCollection,
        busTripCollection,
        productsCollection,
        bundlesCollection,
      ];
    return claims.media === true
      ? [...collections, newsCollection]
      : collections;
  }, [firebaseApp]);

  const modeController = useBuildModeController();
  const firestoreDelegate = useFirestoreDelegate({
    firebaseApp,
    localTextSearchEnabled: false,
  });
  // Dùng Cloudinary làm storage thay vì Firebase Storage
  const storageSource = cloudinaryStorageSource;
  const authController = useFirebaseAuthController({
    firebaseApp,
    signInOptions: ["google.com"] as FirebaseSignInProvider[],
  });
  const userConfigPersistence = useBuildLocalConfigurationPersistence();

  const adminAuthenticator = useMemo(() => {
    if (!firebaseApp) return undefined;
    return createAdminAuthenticator(firebaseApp);
  }, [firebaseApp]);

  const { authLoading, canAccessMainView, notAllowedError } =
    useValidateAuthenticator({
      disabled: !firebaseApp,
      authController,
      authenticator: adminAuthenticator,
      dataSourceDelegate: firestoreDelegate,
      storageSource,
    });

  const navigationController = useBuildNavigationController({
    // Relative to Router basename (/cms/admin) — do not repeat CMS_BASE_PATH here
    basePath: "/",
    collections: collectionsBuilder,
    authController,
    dataSourceDelegate: firestoreDelegate,
  });

  if (firebaseConfigLoading || !firebaseApp) {
    return <CircularProgressCenter />;
  }

  if (configError) {
    return <p className="p-8 text-red-600">{String(configError)}</p>;
  }

  return (
    <SnackbarProvider>
      <ModeControllerProvider value={modeController}>
        <FireCMS
          navigationController={navigationController}
          authController={authController}
          userConfigPersistence={userConfigPersistence}
          dataSourceDelegate={firestoreDelegate}
          storageSource={storageSource}
        >
          {({ loading }) => {
            if (loading || authLoading) {
              return <CircularProgressCenter />;
            }

            if (!canAccessMainView) {
              return (
                <FirebaseLoginView
                  allowSkipLogin={false}
                  signInOptions={["google.com"]}
                  firebaseApp={firebaseApp}
                  authController={authController}
                  notAllowedError={
                    notAllowedError ? CMS_ACCESS_DENIED_MESSAGE : undefined
                  }
                />
              );
            }

            return (
              <Scaffold autoOpenDrawer={false}>
                <AppBar title="Eneden CMS" />
                <Drawer />
                <NavigationRoutes />
                <SideDialogs />
              </Scaffold>
            );
          }}
        </FireCMS>
      </ModeControllerProvider>
    </SnackbarProvider>
  );
}
