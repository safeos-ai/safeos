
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
    loadPackage({"files": [{"filename": "/pack/QEMU,cgthree.bin", "start": 0, "end": 850}, {"filename": "/pack/QEMU,tcx.bin", "start": 850, "end": 2252}, {"filename": "/pack/README", "start": 2252, "end": 7099}, {"filename": "/pack/bamboo.dtb", "start": 7099, "end": 10310}, {"filename": "/pack/bamboo.dts", "start": 10310, "end": 14949}, {"filename": "/pack/bios-256k.bin", "start": 14949, "end": 277093}, {"filename": "/pack/bios-microvm.bin", "start": 277093, "end": 408165}, {"filename": "/pack/bios.bin", "start": 408165, "end": 539237}, {"filename": "/pack/bzImage", "start": 539237, "end": 18624101}, {"filename": "/pack/canyonlands.dtb", "start": 18624101, "end": 18633880}, {"filename": "/pack/canyonlands.dts", "start": 18633880, "end": 18649646}, {"filename": "/pack/descriptors/50-edk2-i386-secure.json", "start": 18649646, "end": 18650350}, {"filename": "/pack/descriptors/50-edk2-x86_64-secure.json", "start": 18650350, "end": 18651079}, {"filename": "/pack/descriptors/60-edk2-aarch64.json", "start": 18651079, "end": 18651689}, {"filename": "/pack/descriptors/60-edk2-arm.json", "start": 18651689, "end": 18652287}, {"filename": "/pack/descriptors/60-edk2-i386.json", "start": 18652287, "end": 18652942}, {"filename": "/pack/descriptors/60-edk2-loongarch64.json", "start": 18652942, "end": 18653547}, {"filename": "/pack/descriptors/60-edk2-riscv64.json", "start": 18653547, "end": 18654132}, {"filename": "/pack/descriptors/60-edk2-x86_64.json", "start": 18654132, "end": 18654834}, {"filename": "/pack/descriptors/meson.build", "start": 18654834, "end": 18655397}, {"filename": "/pack/edk2-aarch64-code.fd.bz2", "start": 18655397, "end": 20221160}, {"filename": "/pack/edk2-arm-code.fd.bz2", "start": 20221160, "end": 21791471}, {"filename": "/pack/edk2-arm-vars.fd.bz2", "start": 21791471, "end": 21791734}, {"filename": "/pack/edk2-i386-code.fd.bz2", "start": 21791734, "end": 23571738}, {"filename": "/pack/edk2-i386-secure-code.fd.bz2", "start": 23571738, "end": 25430404}, {"filename": "/pack/edk2-i386-vars.fd.bz2", "start": 25430404, "end": 25430594}, {"filename": "/pack/edk2-licenses.txt", "start": 25430594, "end": 25473497}, {"filename": "/pack/edk2-loongarch64-code.fd.bz2", "start": 25473497, "end": 26621880}, {"filename": "/pack/edk2-loongarch64-vars.fd.bz2", "start": 26621880, "end": 26622113}, {"filename": "/pack/edk2-riscv-code.fd.bz2", "start": 26622113, "end": 27918639}, {"filename": "/pack/edk2-riscv-vars.fd.bz2", "start": 27918639, "end": 27918874}, {"filename": "/pack/edk2-x86_64-code.fd.bz2", "start": 27918874, "end": 29826129}, {"filename": "/pack/edk2-x86_64-microvm.fd.bz2", "start": 29826129, "end": 31613373}, {"filename": "/pack/edk2-x86_64-secure-code.fd.bz2", "start": 31613373, "end": 33576365}, {"filename": "/pack/efi-e1000.rom", "start": 33576365, "end": 33735597}, {"filename": "/pack/efi-e1000e.rom", "start": 33735597, "end": 33894829}, {"filename": "/pack/efi-eepro100.rom", "start": 33894829, "end": 34054061}, {"filename": "/pack/efi-ne2k_pci.rom", "start": 34054061, "end": 34211757}, {"filename": "/pack/efi-pcnet.rom", "start": 34211757, "end": 34369453}, {"filename": "/pack/efi-rtl8139.rom", "start": 34369453, "end": 34530221}, {"filename": "/pack/efi-virtio.rom", "start": 34530221, "end": 34690989}, {"filename": "/pack/efi-vmxnet3.rom", "start": 34690989, "end": 34847661}, {"filename": "/pack/hppa-firmware.img", "start": 34847661, "end": 35015305}, {"filename": "/pack/hppa-firmware64.img", "start": 35015305, "end": 35221409}, {"filename": "/pack/initramfs.cpio.gz", "start": 35221409, "end": 45034609}, {"filename": "/pack/keymaps/ar", "start": 45034609, "end": 45063214}, {"filename": "/pack/keymaps/bepo", "start": 45063214, "end": 45091023}, {"filename": "/pack/keymaps/cz", "start": 45091023, "end": 45120232}, {"filename": "/pack/keymaps/da", "start": 45120232, "end": 45149462}, {"filename": "/pack/keymaps/de", "start": 45149462, "end": 45178645}, {"filename": "/pack/keymaps/de-ch", "start": 45178645, "end": 45207859}, {"filename": "/pack/keymaps/en-gb", "start": 45207859, "end": 45237078}, {"filename": "/pack/keymaps/en-us", "start": 45237078, "end": 45264164}, {"filename": "/pack/keymaps/es", "start": 45264164, "end": 45293367}, {"filename": "/pack/keymaps/et", "start": 45293367, "end": 45320658}, {"filename": "/pack/keymaps/fi", "start": 45320658, "end": 45349262}, {"filename": "/pack/keymaps/fo", "start": 45349262, "end": 45378479}, {"filename": "/pack/keymaps/fr", "start": 45378479, "end": 45407683}, {"filename": "/pack/keymaps/fr-be", "start": 45407683, "end": 45436894}, {"filename": "/pack/keymaps/fr-ca", "start": 45436894, "end": 45464458}, {"filename": "/pack/keymaps/fr-ch", "start": 45464458, "end": 45493673}, {"filename": "/pack/keymaps/hr", "start": 45493673, "end": 45522928}, {"filename": "/pack/keymaps/hu", "start": 45522928, "end": 45552135}, {"filename": "/pack/keymaps/is", "start": 45552135, "end": 45581389}, {"filename": "/pack/keymaps/it", "start": 45581389, "end": 45610701}, {"filename": "/pack/keymaps/ja", "start": 45610701, "end": 45637864}, {"filename": "/pack/keymaps/lt", "start": 45637864, "end": 45667030}, {"filename": "/pack/keymaps/lv", "start": 45667030, "end": 45695648}, {"filename": "/pack/keymaps/meson.build", "start": 45695648, "end": 45697192}, {"filename": "/pack/keymaps/mk", "start": 45697192, "end": 45724877}, {"filename": "/pack/keymaps/nl", "start": 45724877, "end": 45754145}, {"filename": "/pack/keymaps/no", "start": 45754145, "end": 45783708}, {"filename": "/pack/keymaps/pl", "start": 45783708, "end": 45813035}, {"filename": "/pack/keymaps/pt", "start": 45813035, "end": 45842230}, {"filename": "/pack/keymaps/pt-br", "start": 45842230, "end": 45871405}, {"filename": "/pack/keymaps/ru", "start": 45871405, "end": 45899109}, {"filename": "/pack/keymaps/sl", "start": 45899109, "end": 45903741}, {"filename": "/pack/keymaps/sv", "start": 45903741, "end": 45907087}, {"filename": "/pack/keymaps/th", "start": 45907087, "end": 45934916}, {"filename": "/pack/keymaps/tr", "start": 45934916, "end": 45964058}, {"filename": "/pack/kvmvapic.bin", "start": 45964058, "end": 45973274}, {"filename": "/pack/linuxboot.bin", "start": 45973274, "end": 45974298}, {"filename": "/pack/linuxboot_dma.bin", "start": 45974298, "end": 45975834}, {"filename": "/pack/meson.build", "start": 45975834, "end": 45978491}, {"filename": "/pack/multiboot.bin", "start": 45978491, "end": 45979515}, {"filename": "/pack/multiboot_dma.bin", "start": 45979515, "end": 45980539}, {"filename": "/pack/npcm7xx_bootrom.bin", "start": 45980539, "end": 45981307}, {"filename": "/pack/npcm8xx_bootrom.bin", "start": 45981307, "end": 45981915}, {"filename": "/pack/openbios-ppc", "start": 45981915, "end": 46659115}, {"filename": "/pack/openbios-sparc32", "start": 46659115, "end": 47041195}, {"filename": "/pack/openbios-sparc64", "start": 47041195, "end": 48634603}, {"filename": "/pack/opensbi-riscv32-generic-fw_dynamic.bin", "start": 48634603, "end": 48902915}, {"filename": "/pack/opensbi-riscv64-generic-fw_dynamic.bin", "start": 48902915, "end": 49175419}, {"filename": "/pack/optionrom/Makefile", "start": 49175419, "end": 49177497}, {"filename": "/pack/optionrom/flat.lds", "start": 49177497, "end": 49177567}, {"filename": "/pack/optionrom/kvmvapic.S", "start": 49177567, "end": 49182800}, {"filename": "/pack/optionrom/linuxboot.S", "start": 49182800, "end": 49187323}, {"filename": "/pack/optionrom/linuxboot_dma.c", "start": 49187323, "end": 49193494}, {"filename": "/pack/optionrom/multiboot.S", "start": 49193494, "end": 49198664}, {"filename": "/pack/optionrom/multiboot_dma.S", "start": 49198664, "end": 49198712}, {"filename": "/pack/optionrom/optionrom.h", "start": 49198712, "end": 49207332}, {"filename": "/pack/optionrom/optrom.h", "start": 49207332, "end": 49209934}, {"filename": "/pack/optionrom/optrom_fw_cfg.h", "start": 49209934, "end": 49212556}, {"filename": "/pack/optionrom/pvh.S", "start": 49212556, "end": 49216882}, {"filename": "/pack/optionrom/pvh_main.c", "start": 49216882, "end": 49221419}, {"filename": "/pack/palcode-clipper", "start": 49221419, "end": 49375147}, {"filename": "/pack/petalogix-ml605.dtb", "start": 49375147, "end": 49385029}, {"filename": "/pack/petalogix-ml605.dts", "start": 49385029, "end": 49395331}, {"filename": "/pack/petalogix-s3adsp1800.dtb", "start": 49395331, "end": 49403492}, {"filename": "/pack/petalogix-s3adsp1800.dts", "start": 49403492, "end": 49411568}, {"filename": "/pack/pnv-pnor.bin", "start": 49411568, "end": 49550832}, {"filename": "/pack/pvh.bin", "start": 49550832, "end": 49552368}, {"filename": "/pack/pxe-e1000.rom", "start": 49552368, "end": 49619440}, {"filename": "/pack/pxe-eepro100.rom", "start": 49619440, "end": 49680880}, {"filename": "/pack/pxe-ne2k_pci.rom", "start": 49680880, "end": 49742320}, {"filename": "/pack/pxe-pcnet.rom", "start": 49742320, "end": 49803760}, {"filename": "/pack/pxe-rtl8139.rom", "start": 49803760, "end": 49865200}, {"filename": "/pack/pxe-virtio.rom", "start": 49865200, "end": 49925616}, {"filename": "/pack/qboot.rom", "start": 49925616, "end": 49991152}, {"filename": "/pack/qemu-nsis.bmp", "start": 49991152, "end": 50145694}, {"filename": "/pack/qemu-nsis.ico", "start": 50145694, "end": 50150540}, {"filename": "/pack/qemu.rsrc", "start": 50150540, "end": 50285162}, {"filename": "/pack/qemu_logo.svg", "start": 50285162, "end": 50317609}, {"filename": "/pack/qemu_vga.ndrv", "start": 50317609, "end": 50336361}, {"filename": "/pack/s390-ccw.img", "start": 50336361, "end": 50432361}, {"filename": "/pack/s390-ccw/Makefile", "start": 50432361, "end": 50436998}, {"filename": "/pack/s390-ccw/bootmap.c", "start": 50436998, "end": 50468937}, {"filename": "/pack/s390-ccw/bootmap.h", "start": 50468937, "end": 50483795}, {"filename": "/pack/s390-ccw/bswap.h", "start": 50483795, "end": 50484745}, {"filename": "/pack/s390-ccw/cio.c", "start": 50484745, "end": 50497391}, {"filename": "/pack/s390-ccw/cio.h", "start": 50497391, "end": 50511242}, {"filename": "/pack/s390-ccw/dasd-ipl.c", "start": 50511242, "end": 50517755}, {"filename": "/pack/s390-ccw/dasd-ipl.h", "start": 50517755, "end": 50518166}, {"filename": "/pack/s390-ccw/helper.h", "start": 50518166, "end": 50519223}, {"filename": "/pack/s390-ccw/iplb.h", "start": 50519223, "end": 50521019}, {"filename": "/pack/s390-ccw/jump2ipl.c", "start": 50521019, "end": 50524066}, {"filename": "/pack/s390-ccw/main.c", "start": 50524066, "end": 50532643}, {"filename": "/pack/s390-ccw/menu.c", "start": 50532643, "end": 50538509}, {"filename": "/pack/s390-ccw/netmain.c", "start": 50538509, "end": 50553076}, {"filename": "/pack/s390-ccw/s390-arch.h", "start": 50553076, "end": 50557637}, {"filename": "/pack/s390-ccw/s390-ccw.h", "start": 50557637, "end": 50561625}, {"filename": "/pack/s390-ccw/s390-time.h", "start": 50561625, "end": 50561985}, {"filename": "/pack/s390-ccw/sclp.c", "start": 50561985, "end": 50565667}, {"filename": "/pack/s390-ccw/sclp.h", "start": 50565667, "end": 50568890}, {"filename": "/pack/s390-ccw/scsi.h", "start": 50568890, "end": 50576200}, {"filename": "/pack/s390-ccw/start.S", "start": 50576200, "end": 50579322}, {"filename": "/pack/s390-ccw/virtio-blkdev.c", "start": 50579322, "end": 50585389}, {"filename": "/pack/s390-ccw/virtio-net.c", "start": 50585389, "end": 50589182}, {"filename": "/pack/s390-ccw/virtio-scsi.c", "start": 50589182, "end": 50604475}, {"filename": "/pack/s390-ccw/virtio-scsi.h", "start": 50604475, "end": 50606559}, {"filename": "/pack/s390-ccw/virtio.c", "start": 50606559, "end": 50616109}, {"filename": "/pack/s390-ccw/virtio.h", "start": 50616109, "end": 50624120}, {"filename": "/pack/skiboot.lid", "start": 50624120, "end": 53217080}, {"filename": "/pack/slof.bin", "start": 53217080, "end": 54213264}, {"filename": "/pack/u-boot-sam460-20100605.bin", "start": 54213264, "end": 54737552}, {"filename": "/pack/u-boot.e500", "start": 54737552, "end": 55159272}, {"filename": "/pack/vgabios-ati.bin", "start": 55159272, "end": 55198696}, {"filename": "/pack/vgabios-bochs-display.bin", "start": 55198696, "end": 55227368}, {"filename": "/pack/vgabios-cirrus.bin", "start": 55227368, "end": 55266280}, {"filename": "/pack/vgabios-qxl.bin", "start": 55266280, "end": 55305704}, {"filename": "/pack/vgabios-ramfb.bin", "start": 55305704, "end": 55334376}, {"filename": "/pack/vgabios-stdvga.bin", "start": 55334376, "end": 55373800}, {"filename": "/pack/vgabios-virtio.bin", "start": 55373800, "end": 55413224}, {"filename": "/pack/vgabios-vmware.bin", "start": 55413224, "end": 55452648}, {"filename": "/pack/vgabios.bin", "start": 55452648, "end": 55491560}, {"filename": "/pack/vof-nvram.bin", "start": 55491560, "end": 55507944}, {"filename": "/pack/vof.bin", "start": 55507944, "end": 55511400}, {"filename": "/pack/vof/Makefile", "start": 55511400, "end": 55512200}, {"filename": "/pack/vof/bootmem.c", "start": 55512200, "end": 55512511}, {"filename": "/pack/vof/ci.c", "start": 55512511, "end": 55514393}, {"filename": "/pack/vof/entry.S", "start": 55514393, "end": 55515350}, {"filename": "/pack/vof/libc.c", "start": 55515350, "end": 55516348}, {"filename": "/pack/vof/main.c", "start": 55516348, "end": 55516946}, {"filename": "/pack/vof/vof.h", "start": 55516946, "end": 55518157}, {"filename": "/pack/vof/vof.lds", "start": 55518157, "end": 55518776}], "remote_package_size": 55518776});

  })();

