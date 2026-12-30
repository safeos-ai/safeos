
  var Module = typeof Module !== 'undefined' ? Module : {};

  if (!Module.expectedDataFileDownloads) {
    Module.expectedDataFileDownloads = 0;
  }

  Module.expectedDataFileDownloads++;
  (function() {
    // Do not attempt to redownload the virtual filesystem data when in a pthread or a Wasm Worker context.
    if (Module['ENVIRONMENT_IS_PTHREAD'] || Module['$ww']) return;
    var loadPackage = function(metadata) {

      var PACKAGE_PATH = '';
      if (typeof window === 'object') {
        PACKAGE_PATH = window['encodeURIComponent'](window.location.pathname.toString().substring(0, window.location.pathname.toString().lastIndexOf('/')) + '/');
      } else if (typeof process === 'undefined' && typeof location !== 'undefined') {
        // web worker
        PACKAGE_PATH = encodeURIComponent(location.pathname.toString().substring(0, location.pathname.toString().lastIndexOf('/')) + '/');
      }
      var PACKAGE_NAME = 'qemu-system-x86_64.data';
      var REMOTE_PACKAGE_BASE = 'qemu-system-x86_64.data';
      if (typeof Module['locateFilePackage'] === 'function' && !Module['locateFile']) {
        Module['locateFile'] = Module['locateFilePackage'];
        err('warning: you defined Module.locateFilePackage, that has been renamed to Module.locateFile (using your locateFilePackage for now)');
      }
      var REMOTE_PACKAGE_NAME = Module['locateFile'] ? Module['locateFile'](REMOTE_PACKAGE_BASE, '') : REMOTE_PACKAGE_BASE;
var REMOTE_PACKAGE_SIZE = metadata['remote_package_size'];

      function fetchRemotePackage(packageName, packageSize, callback, errback) {
        if (typeof process === 'object' && typeof process.versions === 'object' && typeof process.versions.node === 'string') {
          require('fs').readFile(packageName, function(err, contents) {
            if (err) {
              errback(err);
            } else {
              callback(contents.buffer);
            }
          });
          return;
        }
        var xhr = new XMLHttpRequest();
        xhr.open('GET', packageName, true);
        xhr.responseType = 'arraybuffer';
        xhr.onprogress = function(event) {
          var url = packageName;
          var size = packageSize;
          if (event.total) size = event.total;
          if (event.loaded) {
            if (!xhr.addedTotal) {
              xhr.addedTotal = true;
              if (!Module.dataFileDownloads) Module.dataFileDownloads = {};
              Module.dataFileDownloads[url] = {
                loaded: event.loaded,
                total: size
              };
            } else {
              Module.dataFileDownloads[url].loaded = event.loaded;
            }
            var total = 0;
            var loaded = 0;
            var num = 0;
            for (var download in Module.dataFileDownloads) {
            var data = Module.dataFileDownloads[download];
              total += data.total;
              loaded += data.loaded;
              num++;
            }
            total = Math.ceil(total * Module.expectedDataFileDownloads/num);
            if (Module['setStatus']) Module['setStatus'](`Downloading data... (${loaded}/${total})`);
          } else if (!Module.dataFileDownloads) {
            if (Module['setStatus']) Module['setStatus']('Downloading data...');
          }
        };
        xhr.onerror = function(event) {
          throw new Error("NetworkError for: " + packageName);
        }
        xhr.onload = function(event) {
          if (xhr.status == 200 || xhr.status == 304 || xhr.status == 206 || (xhr.status == 0 && xhr.response)) { // file URLs can return 0
            var packageData = xhr.response;
            callback(packageData);
          } else {
            throw new Error(xhr.statusText + " : " + xhr.responseURL);
          }
        };
        xhr.send(null);
      };

      function handleError(error) {
        console.error('package error:', error);
      };

      var fetchedCallback = null;
      var fetched = Module['getPreloadedPackage'] ? Module['getPreloadedPackage'](REMOTE_PACKAGE_NAME, REMOTE_PACKAGE_SIZE) : null;

      if (!fetched) fetchRemotePackage(REMOTE_PACKAGE_NAME, REMOTE_PACKAGE_SIZE, function(data) {
        if (fetchedCallback) {
          fetchedCallback(data);
          fetchedCallback = null;
        } else {
          fetched = data;
        }
      }, handleError);

    function runWithFS() {

      function assert(check, msg) {
        if (!check) throw msg + new Error().stack;
      }
Module['FS_createPath']("/", "pack", true, true);
Module['FS_createPath']("/pack", "descriptors", true, true);
Module['FS_createPath']("/pack", "keymaps", true, true);
Module['FS_createPath']("/pack", "optionrom", true, true);
Module['FS_createPath']("/pack", "s390-ccw", true, true);
Module['FS_createPath']("/pack", "vof", true, true);

      /** @constructor */
      function DataRequest(start, end, audio) {
        this.start = start;
        this.end = end;
        this.audio = audio;
      }
      DataRequest.prototype = {
        requests: {},
        open: function(mode, name) {
          this.name = name;
          this.requests[name] = this;
          Module['addRunDependency'](`fp ${this.name}`);
        },
        send: function() {},
        onload: function() {
          var byteArray = this.byteArray.subarray(this.start, this.end);
          this.finish(byteArray);
        },
        finish: function(byteArray) {
          var that = this;
          // canOwn this data in the filesystem, it is a slide into the heap that will never change
          Module['FS_createDataFile'](this.name, null, byteArray, true, true, true);
          Module['removeRunDependency'](`fp ${that.name}`);
          this.requests[this.name] = null;
        }
      };

      var files = metadata['files'];
      for (var i = 0; i < files.length; ++i) {
        new DataRequest(files[i]['start'], files[i]['end'], files[i]['audio'] || 0).open('GET', files[i]['filename']);
      }

      function processPackageData(arrayBuffer) {
        assert(arrayBuffer, 'Loading data file failed.');
        assert(arrayBuffer.constructor.name === ArrayBuffer.name, 'bad input to processPackageData');
        var byteArray = new Uint8Array(arrayBuffer);
        var curr;
        // Reuse the bytearray from the XHR as the source for file reads.
          DataRequest.prototype.byteArray = byteArray;
          var files = metadata['files'];
          for (var i = 0; i < files.length; ++i) {
            DataRequest.prototype.requests[files[i].filename].onload();
          }          Module['removeRunDependency']('datafile_qemu-system-x86_64.data');

      };
      Module['addRunDependency']('datafile_qemu-system-x86_64.data');

      if (!Module.preloadResults) Module.preloadResults = {};

      Module.preloadResults[PACKAGE_NAME] = {fromCache: false};
      if (fetched) {
        processPackageData(fetched);
        fetched = null;
      } else {
        fetchedCallback = processPackageData;
      }

    }
    if (Module['calledRun']) {
      runWithFS();
    } else {
      if (!Module['preRun']) Module['preRun'] = [];
      Module["preRun"].push(runWithFS); // FS is not initialized yet, wait for it
    }

    }
    loadPackage({"files": [{"filename": "/pack/QEMU,cgthree.bin", "start": 0, "end": 850}, {"filename": "/pack/QEMU,tcx.bin", "start": 850, "end": 2252}, {"filename": "/pack/README", "start": 2252, "end": 7099}, {"filename": "/pack/bamboo.dtb", "start": 7099, "end": 10310}, {"filename": "/pack/bamboo.dts", "start": 10310, "end": 14949}, {"filename": "/pack/bios-256k.bin", "start": 14949, "end": 277093}, {"filename": "/pack/bios-microvm.bin", "start": 277093, "end": 408165}, {"filename": "/pack/bios.bin", "start": 408165, "end": 539237}, {"filename": "/pack/canyonlands.dtb", "start": 539237, "end": 549016}, {"filename": "/pack/canyonlands.dts", "start": 549016, "end": 564782}, {"filename": "/pack/descriptors/50-edk2-i386-secure.json", "start": 564782, "end": 565486}, {"filename": "/pack/descriptors/50-edk2-x86_64-secure.json", "start": 565486, "end": 566215}, {"filename": "/pack/descriptors/60-edk2-aarch64.json", "start": 566215, "end": 566825}, {"filename": "/pack/descriptors/60-edk2-arm.json", "start": 566825, "end": 567423}, {"filename": "/pack/descriptors/60-edk2-i386.json", "start": 567423, "end": 568078}, {"filename": "/pack/descriptors/60-edk2-loongarch64.json", "start": 568078, "end": 568683}, {"filename": "/pack/descriptors/60-edk2-riscv64.json", "start": 568683, "end": 569268}, {"filename": "/pack/descriptors/60-edk2-x86_64.json", "start": 569268, "end": 569970}, {"filename": "/pack/descriptors/meson.build", "start": 569970, "end": 570533}, {"filename": "/pack/edk2-aarch64-code.fd.bz2", "start": 570533, "end": 2136296}, {"filename": "/pack/edk2-arm-code.fd.bz2", "start": 2136296, "end": 3706607}, {"filename": "/pack/edk2-arm-vars.fd.bz2", "start": 3706607, "end": 3706870}, {"filename": "/pack/edk2-i386-code.fd.bz2", "start": 3706870, "end": 5486874}, {"filename": "/pack/edk2-i386-secure-code.fd.bz2", "start": 5486874, "end": 7345540}, {"filename": "/pack/edk2-i386-vars.fd.bz2", "start": 7345540, "end": 7345730}, {"filename": "/pack/edk2-licenses.txt", "start": 7345730, "end": 7388633}, {"filename": "/pack/edk2-loongarch64-code.fd.bz2", "start": 7388633, "end": 8537016}, {"filename": "/pack/edk2-loongarch64-vars.fd.bz2", "start": 8537016, "end": 8537249}, {"filename": "/pack/edk2-riscv-code.fd.bz2", "start": 8537249, "end": 9833775}, {"filename": "/pack/edk2-riscv-vars.fd.bz2", "start": 9833775, "end": 9834010}, {"filename": "/pack/edk2-x86_64-code.fd.bz2", "start": 9834010, "end": 11741265}, {"filename": "/pack/edk2-x86_64-microvm.fd.bz2", "start": 11741265, "end": 13528509}, {"filename": "/pack/edk2-x86_64-secure-code.fd.bz2", "start": 13528509, "end": 15491501}, {"filename": "/pack/efi-e1000.rom", "start": 15491501, "end": 15650733}, {"filename": "/pack/efi-e1000e.rom", "start": 15650733, "end": 15809965}, {"filename": "/pack/efi-eepro100.rom", "start": 15809965, "end": 15969197}, {"filename": "/pack/efi-ne2k_pci.rom", "start": 15969197, "end": 16126893}, {"filename": "/pack/efi-pcnet.rom", "start": 16126893, "end": 16284589}, {"filename": "/pack/efi-rtl8139.rom", "start": 16284589, "end": 16445357}, {"filename": "/pack/efi-virtio.rom", "start": 16445357, "end": 16606125}, {"filename": "/pack/efi-vmxnet3.rom", "start": 16606125, "end": 16762797}, {"filename": "/pack/hppa-firmware.img", "start": 16762797, "end": 16930441}, {"filename": "/pack/hppa-firmware64.img", "start": 16930441, "end": 17136545}, {"filename": "/pack/kernel.img", "start": 17136545, "end": 20468609}, {"filename": "/pack/keymaps/ar", "start": 20468609, "end": 20497214}, {"filename": "/pack/keymaps/bepo", "start": 20497214, "end": 20525023}, {"filename": "/pack/keymaps/cz", "start": 20525023, "end": 20554232}, {"filename": "/pack/keymaps/da", "start": 20554232, "end": 20583462}, {"filename": "/pack/keymaps/de", "start": 20583462, "end": 20612645}, {"filename": "/pack/keymaps/de-ch", "start": 20612645, "end": 20641859}, {"filename": "/pack/keymaps/en-gb", "start": 20641859, "end": 20671078}, {"filename": "/pack/keymaps/en-us", "start": 20671078, "end": 20698164}, {"filename": "/pack/keymaps/es", "start": 20698164, "end": 20727367}, {"filename": "/pack/keymaps/et", "start": 20727367, "end": 20754658}, {"filename": "/pack/keymaps/fi", "start": 20754658, "end": 20783262}, {"filename": "/pack/keymaps/fo", "start": 20783262, "end": 20812479}, {"filename": "/pack/keymaps/fr", "start": 20812479, "end": 20841683}, {"filename": "/pack/keymaps/fr-be", "start": 20841683, "end": 20870894}, {"filename": "/pack/keymaps/fr-ca", "start": 20870894, "end": 20898458}, {"filename": "/pack/keymaps/fr-ch", "start": 20898458, "end": 20927673}, {"filename": "/pack/keymaps/hr", "start": 20927673, "end": 20956928}, {"filename": "/pack/keymaps/hu", "start": 20956928, "end": 20986135}, {"filename": "/pack/keymaps/is", "start": 20986135, "end": 21015389}, {"filename": "/pack/keymaps/it", "start": 21015389, "end": 21044701}, {"filename": "/pack/keymaps/ja", "start": 21044701, "end": 21071864}, {"filename": "/pack/keymaps/lt", "start": 21071864, "end": 21101030}, {"filename": "/pack/keymaps/lv", "start": 21101030, "end": 21129648}, {"filename": "/pack/keymaps/meson.build", "start": 21129648, "end": 21131192}, {"filename": "/pack/keymaps/mk", "start": 21131192, "end": 21158877}, {"filename": "/pack/keymaps/nl", "start": 21158877, "end": 21188145}, {"filename": "/pack/keymaps/no", "start": 21188145, "end": 21217708}, {"filename": "/pack/keymaps/pl", "start": 21217708, "end": 21247035}, {"filename": "/pack/keymaps/pt", "start": 21247035, "end": 21276230}, {"filename": "/pack/keymaps/pt-br", "start": 21276230, "end": 21305405}, {"filename": "/pack/keymaps/ru", "start": 21305405, "end": 21333109}, {"filename": "/pack/keymaps/sl", "start": 21333109, "end": 21337741}, {"filename": "/pack/keymaps/sv", "start": 21337741, "end": 21341087}, {"filename": "/pack/keymaps/th", "start": 21341087, "end": 21368916}, {"filename": "/pack/keymaps/tr", "start": 21368916, "end": 21398058}, {"filename": "/pack/kvmvapic.bin", "start": 21398058, "end": 21407274}, {"filename": "/pack/linuxboot.bin", "start": 21407274, "end": 21408298}, {"filename": "/pack/linuxboot_dma.bin", "start": 21408298, "end": 21409834}, {"filename": "/pack/meson.build", "start": 21409834, "end": 21412491}, {"filename": "/pack/multiboot.bin", "start": 21412491, "end": 21413515}, {"filename": "/pack/multiboot_dma.bin", "start": 21413515, "end": 21414539}, {"filename": "/pack/npcm7xx_bootrom.bin", "start": 21414539, "end": 21415307}, {"filename": "/pack/npcm8xx_bootrom.bin", "start": 21415307, "end": 21415915}, {"filename": "/pack/openbios-ppc", "start": 21415915, "end": 22093115}, {"filename": "/pack/openbios-sparc32", "start": 22093115, "end": 22475195}, {"filename": "/pack/openbios-sparc64", "start": 22475195, "end": 24068603}, {"filename": "/pack/opensbi-riscv32-generic-fw_dynamic.bin", "start": 24068603, "end": 24336915}, {"filename": "/pack/opensbi-riscv64-generic-fw_dynamic.bin", "start": 24336915, "end": 24609419}, {"filename": "/pack/optionrom/Makefile", "start": 24609419, "end": 24611497}, {"filename": "/pack/optionrom/flat.lds", "start": 24611497, "end": 24611567}, {"filename": "/pack/optionrom/kvmvapic.S", "start": 24611567, "end": 24616800}, {"filename": "/pack/optionrom/linuxboot.S", "start": 24616800, "end": 24621323}, {"filename": "/pack/optionrom/linuxboot_dma.c", "start": 24621323, "end": 24627494}, {"filename": "/pack/optionrom/multiboot.S", "start": 24627494, "end": 24632664}, {"filename": "/pack/optionrom/multiboot_dma.S", "start": 24632664, "end": 24632712}, {"filename": "/pack/optionrom/optionrom.h", "start": 24632712, "end": 24641332}, {"filename": "/pack/optionrom/optrom.h", "start": 24641332, "end": 24643934}, {"filename": "/pack/optionrom/optrom_fw_cfg.h", "start": 24643934, "end": 24646556}, {"filename": "/pack/optionrom/pvh.S", "start": 24646556, "end": 24650882}, {"filename": "/pack/optionrom/pvh_main.c", "start": 24650882, "end": 24655419}, {"filename": "/pack/palcode-clipper", "start": 24655419, "end": 24809147}, {"filename": "/pack/petalogix-ml605.dtb", "start": 24809147, "end": 24819029}, {"filename": "/pack/petalogix-ml605.dts", "start": 24819029, "end": 24829331}, {"filename": "/pack/petalogix-s3adsp1800.dtb", "start": 24829331, "end": 24837492}, {"filename": "/pack/petalogix-s3adsp1800.dts", "start": 24837492, "end": 24845568}, {"filename": "/pack/pnv-pnor.bin", "start": 24845568, "end": 24984832}, {"filename": "/pack/pvh.bin", "start": 24984832, "end": 24986368}, {"filename": "/pack/pxe-e1000.rom", "start": 24986368, "end": 25053440}, {"filename": "/pack/pxe-eepro100.rom", "start": 25053440, "end": 25114880}, {"filename": "/pack/pxe-ne2k_pci.rom", "start": 25114880, "end": 25176320}, {"filename": "/pack/pxe-pcnet.rom", "start": 25176320, "end": 25237760}, {"filename": "/pack/pxe-rtl8139.rom", "start": 25237760, "end": 25299200}, {"filename": "/pack/pxe-virtio.rom", "start": 25299200, "end": 25359616}, {"filename": "/pack/qboot.rom", "start": 25359616, "end": 25425152}, {"filename": "/pack/qemu-nsis.bmp", "start": 25425152, "end": 25579694}, {"filename": "/pack/qemu-nsis.ico", "start": 25579694, "end": 25584540}, {"filename": "/pack/qemu.rsrc", "start": 25584540, "end": 25719162}, {"filename": "/pack/qemu_logo.svg", "start": 25719162, "end": 25751609}, {"filename": "/pack/qemu_vga.ndrv", "start": 25751609, "end": 25770361}, {"filename": "/pack/rootfs.bin", "start": 25770361, "end": 29964665}, {"filename": "/pack/s390-ccw.img", "start": 29964665, "end": 30060665}, {"filename": "/pack/s390-ccw/Makefile", "start": 30060665, "end": 30065302}, {"filename": "/pack/s390-ccw/bootmap.c", "start": 30065302, "end": 30097241}, {"filename": "/pack/s390-ccw/bootmap.h", "start": 30097241, "end": 30112099}, {"filename": "/pack/s390-ccw/bswap.h", "start": 30112099, "end": 30113049}, {"filename": "/pack/s390-ccw/cio.c", "start": 30113049, "end": 30125695}, {"filename": "/pack/s390-ccw/cio.h", "start": 30125695, "end": 30139546}, {"filename": "/pack/s390-ccw/dasd-ipl.c", "start": 30139546, "end": 30146059}, {"filename": "/pack/s390-ccw/dasd-ipl.h", "start": 30146059, "end": 30146470}, {"filename": "/pack/s390-ccw/helper.h", "start": 30146470, "end": 30147527}, {"filename": "/pack/s390-ccw/iplb.h", "start": 30147527, "end": 30149323}, {"filename": "/pack/s390-ccw/jump2ipl.c", "start": 30149323, "end": 30152370}, {"filename": "/pack/s390-ccw/main.c", "start": 30152370, "end": 30160947}, {"filename": "/pack/s390-ccw/menu.c", "start": 30160947, "end": 30166813}, {"filename": "/pack/s390-ccw/netmain.c", "start": 30166813, "end": 30181380}, {"filename": "/pack/s390-ccw/s390-arch.h", "start": 30181380, "end": 30185941}, {"filename": "/pack/s390-ccw/s390-ccw.h", "start": 30185941, "end": 30189929}, {"filename": "/pack/s390-ccw/s390-time.h", "start": 30189929, "end": 30190289}, {"filename": "/pack/s390-ccw/sclp.c", "start": 30190289, "end": 30193971}, {"filename": "/pack/s390-ccw/sclp.h", "start": 30193971, "end": 30197194}, {"filename": "/pack/s390-ccw/scsi.h", "start": 30197194, "end": 30204504}, {"filename": "/pack/s390-ccw/start.S", "start": 30204504, "end": 30207626}, {"filename": "/pack/s390-ccw/virtio-blkdev.c", "start": 30207626, "end": 30213693}, {"filename": "/pack/s390-ccw/virtio-net.c", "start": 30213693, "end": 30217486}, {"filename": "/pack/s390-ccw/virtio-scsi.c", "start": 30217486, "end": 30232779}, {"filename": "/pack/s390-ccw/virtio-scsi.h", "start": 30232779, "end": 30234863}, {"filename": "/pack/s390-ccw/virtio.c", "start": 30234863, "end": 30244413}, {"filename": "/pack/s390-ccw/virtio.h", "start": 30244413, "end": 30252424}, {"filename": "/pack/skiboot.lid", "start": 30252424, "end": 32845384}, {"filename": "/pack/slof.bin", "start": 32845384, "end": 33841568}, {"filename": "/pack/u-boot-sam460-20100605.bin", "start": 33841568, "end": 34365856}, {"filename": "/pack/u-boot.e500", "start": 34365856, "end": 34787576}, {"filename": "/pack/vgabios-ati.bin", "start": 34787576, "end": 34827000}, {"filename": "/pack/vgabios-bochs-display.bin", "start": 34827000, "end": 34855672}, {"filename": "/pack/vgabios-cirrus.bin", "start": 34855672, "end": 34894584}, {"filename": "/pack/vgabios-qxl.bin", "start": 34894584, "end": 34934008}, {"filename": "/pack/vgabios-ramfb.bin", "start": 34934008, "end": 34962680}, {"filename": "/pack/vgabios-stdvga.bin", "start": 34962680, "end": 35002104}, {"filename": "/pack/vgabios-virtio.bin", "start": 35002104, "end": 35041528}, {"filename": "/pack/vgabios-vmware.bin", "start": 35041528, "end": 35080952}, {"filename": "/pack/vgabios.bin", "start": 35080952, "end": 35119864}, {"filename": "/pack/vof-nvram.bin", "start": 35119864, "end": 35136248}, {"filename": "/pack/vof.bin", "start": 35136248, "end": 35139704}, {"filename": "/pack/vof/Makefile", "start": 35139704, "end": 35140504}, {"filename": "/pack/vof/bootmem.c", "start": 35140504, "end": 35140815}, {"filename": "/pack/vof/ci.c", "start": 35140815, "end": 35142697}, {"filename": "/pack/vof/entry.S", "start": 35142697, "end": 35143654}, {"filename": "/pack/vof/libc.c", "start": 35143654, "end": 35144652}, {"filename": "/pack/vof/main.c", "start": 35144652, "end": 35145250}, {"filename": "/pack/vof/vof.h", "start": 35145250, "end": 35146461}, {"filename": "/pack/vof/vof.lds", "start": 35146461, "end": 35147080}], "remote_package_size": 35147080});

  })();

